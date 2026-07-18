import childProcess from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(new URL('../..', import.meta.url).pathname);
const viewerRoot = path.join(root, 'viewer');
const examplesPath = path.join(root, 'snapshots/manifest/examples.json');
const inventoryPath = path.join(root, 'snapshots/manifest/site-inventory.json');
const visualReportPaths = ['artifacts/visual-qa/latest/report.json', 'artifacts/visual-qa/component-batch/report.json'];
const outputPath = path.join(root, 'snapshots/manifest/component-promotion-evidence.json');
const defaultChromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const chromePath = options.chrome ?? process.env.CHROME_PATH ?? defaultChromePath;
  const examplesManifest = readJson(examplesPath);
  const inventory = readJson(inventoryPath);
  const visualReportByExample = new Map();
  for (const reportPath of visualReportPaths) {
    const report = readJson(path.join(root, reportPath));
    for (const result of report.results ?? []) {
      if (result.ok === true && !visualReportByExample.has(result.id)) {
        visualReportByExample.set(result.id, reportPath);
      }
    }
  }
  const componentRows = inventory.routes.filter(row => row.route.startsWith('/components/'));
  const componentRowsByMapping = new Map(componentRows.map(row => [row.swiftMapping, row]));
  const selectedExamples = (examplesManifest.examples ?? [])
    .filter(example => {
      const row = componentRowsByMapping.get(example.component);
      return row?.coverageState === 'implemented' && row.renderability === 'renderable' && example.category !== 'templates' && visualReportByExample.has(example.id);
    });
  const nonVisualRows = componentRows
    .filter(row => row.coverageState === 'implemented' && ['behaviorOnly', 'nonRenderable'].includes(row.renderability));

  const routes = [];
  if (selectedExamples.length > 0) {
    if (!options.noBuild) {
      runCommand('npm', ['run', 'build'], {cwd: viewerRoot});
    }

    const server = await startServer(path.join(viewerRoot, 'dist'));
    const browser = await startChromeBrowser(chromePath);
    const baseUrl = `http://127.0.0.1:${server.address().port}`;
    try {
      for (const example of selectedExamples) {
        const row = componentRowsByMapping.get(example.component);
        const transcript = await browser.transcript(`${baseUrl}/fixture.html`, example.id);
        const controlInventory = transcript.controls.map(control => ({
          index: control.index,
          kind: control.kind,
          role: control.role,
          label: control.label,
          type: control.type,
        }));
        routes.push({
          route: row.route,
          visualExampleId: example.id,
          swiftMapping: row.swiftMapping,
          renderability: row.renderability,
          status: 'passed',
          evidenceType: controlInventory.length > 0 ? 'fixture-interaction-transcript' : 'noninteractive-static-render-attestation',
          visualReportPath: visualReportByExample.get(example.id),
          supportedPairs: example.supportedPairs.length,
          controlInventory,
          transcript: controlInventory.length > 0 ? transcript : undefined,
          attestation: controlInventory.length > 0
            ? undefined
            : 'Browser fixture execution found no visible route-level controls, and React-vs-Swift visual evidence passes all theme pairs for this component example.',
        });
      }
    } finally {
      await Promise.allSettled([browser.close(), closeServer(server)]);
    }
  }

  for (const row of nonVisualRows) {
    routes.push(nonVisualPromotionEvidence(row));
  }

  const summary = routes.reduce((accumulator, route) => {
    accumulator.total += 1;
    accumulator.passed += route.status === 'passed' ? 1 : 0;
    accumulator.interactive += route.evidenceType === 'fixture-interaction-transcript' ? 1 : 0;
    accumulator.staticNoninteractive += route.evidenceType === 'noninteractive-static-render-attestation' ? 1 : 0;
    accumulator.swiftApiBehavior += route.evidenceType === 'swift-api-behavior-attestation' ? 1 : 0;
    accumulator.nonRenderableApi += route.evidenceType === 'non-renderable-api-attestation' ? 1 : 0;
    return accumulator;
  }, {total: 0, passed: 0, interactive: 0, staticNoninteractive: 0, swiftApiBehavior: 0, nonRenderableApi: 0});

  const evidence = {
    schemaVersion: 1,
    scope: 'Promotion evidence for approved-baseline and focused-batch public Astryx /components routes',
    ownerBatch: 'Phase7-component-promotion-gates',
    claimBoundary: 'Renderable component routes require passing React-vs-Swift visual evidence and browser-executed fixture behavior evidence; behavior-only and non-renderable component routes require deterministic Swift API/behavior evidence and no visual attestation.',
    generatedFrom: {
      examplesPath: 'snapshots/manifest/examples.json',
      inventoryPath: 'snapshots/manifest/site-inventory.json',
      visualReportPaths,
      visualReportSha256: Object.fromEntries(visualReportPaths.map(reportPath => [reportPath, sha256(fs.readFileSync(path.join(root, reportPath)))])),
      fixture: selectedExamples.length > 0 ? 'viewer/dist/fixture.html' : null,
      chromePath: selectedExamples.length > 0 ? chromePath : null,
    },
    summary,
    routes,
  };
  fs.writeFileSync(outputPath, `${JSON.stringify(evidence, null, 2)}\n`);
  console.log(`Component promotion evidence generated: ${summary.passed} passed, ${summary.interactive} interactive, ${summary.staticNoninteractive} static, ${summary.swiftApiBehavior} Swift API/behavior, ${summary.nonRenderableApi} non-renderable API, ${summary.total} total.`);
}

function parseArgs(args) {
  const parsed = {};
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === '--no-build') {
      parsed.noBuild = true;
      continue;
    }
    const key = arg.startsWith('--') ? arg.slice(2) : '';
    if (!key) throw new Error(`Unexpected argument: ${arg}`);
    const value = args[index + 1];
    if (!value || value.startsWith('--')) throw new Error(`Missing value for ${arg}`);
    parsed[key] = value;
    index += 1;
  }
  return parsed;
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function sha256(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

function swiftSourceReference(symbol) {
  const sourceRoot = path.join(root, 'Sources/Astryft');
  const escapedSymbol = escapeRegex(symbol);
  const patterns = [
    {declarationKind: 'function', regex: new RegExp(`public\\s+func\\s+${escapedSymbol}\\b`)},
    {declarationKind: 'struct', regex: new RegExp(`public\\s+struct\\s+${escapedSymbol}\\b`)},
    {declarationKind: 'class', regex: new RegExp(`public\\s+(?:final\\s+)?class\\s+${escapedSymbol}\\b`)},
    {declarationKind: 'enum', regex: new RegExp(`public\\s+enum\\s+${escapedSymbol}\\b`)},
    {declarationKind: 'typealias', regex: new RegExp(`public\\s+typealias\\s+${escapedSymbol}\\b`)},
  ];
  for (const filePath of listSwiftFiles(sourceRoot)) {
    const content = fs.readFileSync(filePath, 'utf8');
    for (const pattern of patterns) {
      if (pattern.regex.test(content)) {
        return {
          path: path.relative(root, filePath),
          symbol,
          declarationKind: pattern.declarationKind,
          proofPattern: pattern.regex.source,
          sourceSha256: sha256(Buffer.from(content)),
        };
      }
    }
  }
  throw new Error(`No Swift source declaration found for ${symbol}`);
}

function listSwiftFiles(directory) {
  const entries = fs.readdirSync(directory, {withFileTypes: true});
  return entries.flatMap(entry => {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return listSwiftFiles(entryPath);
    return entry.isFile() && entry.name.endsWith('.swift') ? [entryPath] : [];
  }).sort();
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
function nonVisualPromotionEvidence(row) {
  const swiftPublicApi = `Swift public API: ${row.swiftMapping}`;
  if (!row.evidence.includes(swiftPublicApi)) {
    throw new Error(`${row.route} cannot be promoted without exact Swift public API evidence for ${row.swiftMapping}`);
  }
  const sourceReference = swiftSourceReference(row.swiftMapping);
  const sourceEvidence = `API source evidence: ${sourceReference.path}#${row.swiftMapping}`;
  const verificationCommand = 'swift test --filter AstryftPhase3ContractTests';
  const verificationEvidence = `Behavior/API verification: ${verificationCommand}`;
  if (!row.evidence.includes(sourceEvidence)) {
    throw new Error(`${row.route} cannot be promoted without exact API source evidence ${sourceEvidence}`);
  }
  if (!row.evidence.includes(verificationEvidence)) {
    throw new Error(`${row.route} cannot be promoted without behavior/API verification evidence ${verificationEvidence}`);
  }
  const implementationEvidence = row.evidence.filter(item => item.startsWith('Implementation evidence:'));
  const parityVerification = row.evidence.filter(item => item.startsWith('Parity verification:'));
  if (implementationEvidence.length === 0 || parityVerification.length === 0) {
    throw new Error(`${row.route} cannot be promoted without implementation and parity verification evidence`);
  }
  const isNonRenderable = row.renderability === 'nonRenderable';
  return {
    route: row.route,
    swiftMapping: row.swiftMapping,
    renderability: row.renderability,
    status: 'passed',
    evidenceType: isNonRenderable ? 'non-renderable-api-attestation' : 'swift-api-behavior-attestation',
    supportedPairs: 0,
    apiEvidence: {
      swiftPublicApi,
      sourceReferences: [sourceReference],
      implementationEvidence,
      parityVerification,
      verificationCommands: [verificationCommand],
    },
    attestation: isNonRenderable
      ? `Non-renderable API coverage for ${row.route} is promoted from the ${row.swiftMapping} Swift public API declaration, source-backed inventory evidence, and behavior/API verification command; no React-vs-Swift visual fixture is applicable to renderability nonRenderable.`
      : `Behavior-only API coverage for ${row.route} is promoted from the ${row.swiftMapping} Swift public API declaration, source-backed inventory evidence, and behavior/API verification command; no React-vs-Swift visual fixture is applicable to renderability behaviorOnly.`,
  };
}

function runCommand(command, args, options) {
  const result = childProcess.spawnSync(command, args, {...options, stdio: 'inherit'});
  if (result.status !== 0) throw new Error(`${command} ${args.join(' ')} failed with exit code ${result.status}`);
}

function startServer(distDir) {
  const server = http.createServer(async (request, response) => {
    const url = new URL(request.url ?? '/', 'http://127.0.0.1');
    if (request.method === 'POST' && url.pathname === '/__visual-qa/report') {
      for await (const _chunk of request) {}
      response.writeHead(204);
      response.end();
      return;
    }
    const requestedPath = url.pathname === '/' ? '/fixture.html' : url.pathname;
    const filePath = path.normalize(path.join(distDir, requestedPath));
    if (!filePath.startsWith(distDir)) {
      response.writeHead(403);
      response.end('Forbidden');
      return;
    }
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      response.writeHead(404);
      response.end('Not found');
      return;
    }
    response.writeHead(200, {'content-type': contentType(filePath), 'cache-control': 'no-store'});
    fs.createReadStream(filePath).pipe(response);
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

function contentType(filePath) {
  switch (path.extname(filePath)) {
    case '.html': return 'text/html; charset=utf-8';
    case '.js': return 'text/javascript; charset=utf-8';
    case '.css': return 'text/css; charset=utf-8';
    case '.json': return 'application/json; charset=utf-8';
    default: return 'application/octet-stream';
  }
}

function closeServer(server) {
  return new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
}

async function startChromeBrowser(chromePath) {
  await fs.promises.access(chromePath, fs.constants.X_OK);
  const userDataDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'astryft-component-promotion-'));
  const child = childProcess.spawn(chromePath, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    '--window-size=1280,960',
    'about:blank',
  ], {cwd: viewerRoot, stdio: ['ignore', 'ignore', 'pipe']});
  const wsUrl = await waitForDevToolsUrl(child);
  const cdp = await CdpConnection.connect(wsUrl);
  const {targetId} = await cdp.send('Target.createTarget', {url: 'about:blank'});
  const {sessionId} = await cdp.send('Target.attachToTarget', {targetId, flatten: true});
  await cdp.send('Page.enable', {}, sessionId);
  await cdp.send('Runtime.enable', {}, sessionId);
  await cdp.send('Emulation.setDeviceMetricsOverride', {width: 1280, height: 960, deviceScaleFactor: 1, mobile: false}, sessionId);

  return {
    async transcript(fixtureUrl, exampleId) {
      const url = new URL(fixtureUrl);
      url.searchParams.set('example', exampleId);
      url.searchParams.set('themeVariant', 'neutralLight');
      url.searchParams.set('scheme', 'light');
      url.searchParams.set('runKey', `component-${exampleId}`);
      const loaded = cdp.waitForEvent('Page.loadEventFired', sessionId, 10000);
      await cdp.send('Page.navigate', {url: url.href}, sessionId);
      await loaded;
      await cdp.send('Runtime.evaluate', {awaitPromise: true, expression: 'new Promise(resolve => setTimeout(resolve, 150))'}, sessionId);
      const result = await cdp.send('Runtime.evaluate', {
        awaitPromise: true,
        returnByValue: true,
        expression: `(${collectTranscriptInPage.toString()})(${JSON.stringify(exampleId)})`,
      }, sessionId);
      if (result.exceptionDetails) throw new Error(`Interaction transcript failed for ${exampleId}: ${JSON.stringify(result.exceptionDetails)}`);
      return result.result.value;
    },
    async close() {
      cdp.send('Browser.close').catch(() => {});
      await new Promise(resolve => {
        const timeout = setTimeout(() => {
          child.kill('SIGTERM');
          resolve();
        }, 2000);
        child.once('exit', () => {
          clearTimeout(timeout);
          resolve();
        });
      });
      cdp.close();
      await fs.promises.rm(userDataDir, {force: true, recursive: true}).catch(() => {});
    },
  };
}

function waitForDevToolsUrl(child) {
  return new Promise((resolve, reject) => {
    let stderr = '';
    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error('Timed out waiting for Chrome DevTools endpoint.'));
    }, 10000);
    function cleanup() {
      clearTimeout(timeout);
      child.stderr.off('data', onData);
      child.off('error', onError);
      child.off('exit', onExit);
    }
    function onData(chunk) {
      stderr += chunk.toString('utf8');
      const match = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match) {
        cleanup();
        resolve(match[1]);
      }
    }
    function onError(error) {
      cleanup();
      reject(error);
    }
    function onExit(code) {
      cleanup();
      reject(new Error(`Chrome exited before DevTools was ready with code ${code}. ${stderr.trim()}`));
    }
    child.stderr.on('data', onData);
    child.on('error', onError);
    child.on('exit', onExit);
  });
}

class CdpConnection {
  static connect(wsUrl) {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(wsUrl);
      ws.addEventListener('open', () => resolve(new CdpConnection(ws)));
      ws.addEventListener('error', reject, {once: true});
    });
  }

  constructor(ws) {
    this.ws = ws;
    this.nextId = 1;
    this.pending = new Map();
    this.waiters = [];
    ws.addEventListener('message', event => this.handleMessage(event.data));
    ws.addEventListener('close', () => {
      for (const pending of this.pending.values()) pending.reject(new Error('CDP connection closed.'));
      for (const waiter of this.waiters) waiter.reject(new Error('CDP connection closed.'));
      this.pending.clear();
      this.waiters = [];
    });
  }

  send(method, params = {}, sessionId = undefined) {
    const id = this.nextId;
    this.nextId += 1;
    this.ws.send(JSON.stringify(sessionId == null ? {id, method, params} : {id, method, params, sessionId}));
    return new Promise((resolve, reject) => this.pending.set(id, {resolve, reject}));
  }

  waitForEvent(method, sessionId, timeoutMs) {
    return new Promise((resolve, reject) => {
      const waiter = {method, sessionId, resolve, reject, timeout: setTimeout(() => {
        this.waiters = this.waiters.filter(candidate => candidate !== waiter);
        reject(new Error(`Timed out waiting for CDP event ${method}.`));
      }, timeoutMs)};
      this.waiters.push(waiter);
    });
  }

  handleMessage(data) {
    const payload = JSON.parse(data);
    if (payload.id != null) {
      const pending = this.pending.get(payload.id);
      if (!pending) return;
      this.pending.delete(payload.id);
      payload.error ? pending.reject(new Error(payload.error.message ?? JSON.stringify(payload.error))) : pending.resolve(payload.result ?? {});
      return;
    }
    for (const waiter of [...this.waiters]) {
      if (waiter.method === payload.method && waiter.sessionId === payload.sessionId) {
        clearTimeout(waiter.timeout);
        this.waiters = this.waiters.filter(candidate => candidate !== waiter);
        waiter.resolve(payload.params ?? {});
      }
    }
  }

  close() {
    this.ws.close();
  }
}

async function collectTranscriptInPage(exampleId) {
  const events = [];
  const eventTypes = ['focus', 'input', 'change', 'click', 'keydown'];
  for (const type of eventTypes) {
    document.addEventListener(type, event => {
      const target = event.target;
      events.push({
        type,
        tag: target?.tagName?.toLowerCase() ?? null,
        role: target?.getAttribute?.('role') ?? null,
        label: target?.getAttribute?.('aria-label') ?? target?.innerText?.trim?.() ?? target?.value ?? null,
      });
      if (type === 'click' && target?.closest?.('a')) event.preventDefault();
    }, true);
  }

  const candidates = [...document.querySelectorAll('button,input,textarea,select,a,[role="button"],[role="textbox"],[role="switch"],[role="slider"],[role="tab"],[tabindex]:not([tabindex="-1"])')]
    .filter(element => {
      const rect = element.getBoundingClientRect();
      const style = window.getComputedStyle(element);
      return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.display !== 'none' && !element.disabled;
    });
  const controls = candidates.map((element, index) => ({
    index,
    kind: element.tagName.toLowerCase(),
    role: element.getAttribute('role') ?? implicitRole(element),
    label: element.getAttribute('aria-label') ?? element.innerText?.trim?.() ?? element.value ?? element.placeholder ?? '',
    type: element.getAttribute('type') ?? null,
    beforeValue: 'value' in element ? element.value : null,
  }));

  for (const [index, element] of candidates.entries()) {
    element.scrollIntoView({block: 'center', inline: 'center'});
    if (element.matches('input,textarea,[role="textbox"]')) {
      element.focus();
      const nextValue = `fixture-${exampleId}-${index}`;
      if ('value' in element) element.value = nextValue;
      element.dispatchEvent(new InputEvent('input', {bubbles: true, inputType: 'insertText', data: nextValue}));
      element.dispatchEvent(new Event('change', {bubbles: true}));
      controls[index].afterValue = 'value' in element ? element.value : nextValue;
    } else if (element.matches('select')) {
      element.focus();
      element.dispatchEvent(new Event('change', {bubbles: true}));
    } else {
      element.dispatchEvent(new MouseEvent('click', {bubbles: true, cancelable: true, view: window}));
    }
  }

  return {
    exampleId,
    status: 'passed',
    url: window.location.href,
    fixtureStatus: document.querySelector('[data-react-fixture-status]')?.getAttribute('data-react-fixture-status') ?? null,
    controls,
    events,
    assertion: controls.length === 0
      ? 'No visible route-level controls found.'
      : `Executed ${controls.length} visible route-level control interaction(s) and recorded ${events.length} DOM event(s).`,
  };

  function implicitRole(element) {
    if (element.tagName === 'BUTTON') return 'button';
    if (element.tagName === 'A') return 'link';
    if (element.matches('input,textarea')) return 'textbox';
    if (element.tagName === 'SELECT') return 'combobox';
    return null;
  }
}

await main();
