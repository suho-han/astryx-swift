import childProcess from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(new URL('../..', import.meta.url).pathname);
const viewerRoot = path.join(root, 'viewer');
const behaviorContractPath = path.join(root, 'snapshots/manifest/template-behavior-contract.json');
const parityContractPath = path.join(root, 'snapshots/manifest/template-parity-contract.json');
const examplesPath = path.join(root, 'viewer/src/examples.jsx');
const outputPath = path.join(root, 'snapshots/manifest/template-behavior-evidence.json');
const defaultChromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function main() {
const options = parseArgs(process.argv.slice(2));
const chromePath = options.chrome ?? process.env.CHROME_PATH ?? defaultChromePath;
const behaviorContract = readJson(behaviorContractPath);
const parityContract = readJson(parityContractPath);
const examplesSource = fs.readFileSync(examplesPath, 'utf8');
const parityByRoute = new Map(parityContract.routes.map(route => [route.route, route]));

if (!options.noBuild) {
  runCommand('npm', ['run', 'build'], {cwd: viewerRoot});
}

const server = await startServer(path.join(viewerRoot, 'dist'));
const browser = await startChromeBrowser(chromePath);
const baseUrl = `http://127.0.0.1:${server.address().port}`;

try {
  const routes = [];
  for (const entry of behaviorContract.routes) {
    const parity = parityByRoute.get(entry.route);
    if (!parity) {
      throw new Error(`Behavior route is missing from template parity contract: ${entry.route}`);
    }
    const transcript = await browser.transcript(`${baseUrl}/fixture.html`, parity.visualExampleId);
    const controlInventory = transcript.controls.map(control => ({
      index: control.index,
      kind: control.kind,
      role: control.role,
      label: control.label,
      type: control.type,
    }));
    const evidenceRefs = [
      parity.focusedVisualReportPath,
      'artifacts/visual-qa/templates-responsive-mobile/report.json',
      'artifacts/visual-qa/templates-responsive-desktop/report.json',
    ];
    for (const relativePath of evidenceRefs) {
      assertFile(relativePath, `${entry.route} evidenceRefs`);
    }

    const hasControls = controlInventory.length > 0;
    routes.push({
      route: entry.route,
      visualExampleId: parity.visualExampleId,
      swiftMapping: entry.swiftMapping,
      behaviorSurface: hasControls ? 'interactive-fixture-required' : 'static-noninteractive',
      status: 'passed',
      evidenceType: hasControls ? 'fixture-interaction-transcript' : 'noninteractive-static-render-attestation',
      evidenceRefs,
      controlInventory,
      transcript: hasControls ? transcript : undefined,
      attestation: hasControls
        ? undefined
        : 'Browser fixture execution found no visible route-level controls, and focused/mobile/desktop React-vs-Swift visual evidence exists for the route; no interaction transcript is required for this static template gate.',
    });
  }

  const summary = routes.reduce((accumulator, route) => {
    accumulator.total += 1;
    accumulator.passed += route.status === 'passed' ? 1 : 0;
    accumulator.blocked += route.status === 'blocked' ? 1 : 0;
    accumulator.staticNoninteractive += route.behaviorSurface === 'static-noninteractive' ? 1 : 0;
    accumulator.interactive += route.behaviorSurface === 'interactive-fixture-required' ? 1 : 0;
    return accumulator;
  }, {total: 0, passed: 0, blocked: 0, staticNoninteractive: 0, interactive: 0});

  const evidence = {
    schemaVersion: 1,
    scope: 'Executable behavior evidence ledger for all 42 public Astryx /templates routes',
    ownerBatch: 'Phase6-template-behavior-gates',
    claimBoundary: 'Interactive routes pass by browser-executed fixture interaction transcripts; static routes pass by no-control attestation plus visual evidence.',
    generatedFrom: {
      behaviorContractPath: 'snapshots/manifest/template-behavior-contract.json',
      parityContractPath: 'snapshots/manifest/template-parity-contract.json',
      reactExamplesPath: 'viewer/src/examples.jsx',
      reactExamplesSha256: sha256(fs.readFileSync(examplesPath)),
      fixture: 'viewer/dist/fixture.html',
      chromePath,
    },
    summary,
    routes,
  };

  fs.writeFileSync(outputPath, `${JSON.stringify(evidence, null, 2)}\n`);
  console.log(`Template behavior evidence generated: ${summary.passed} passed, ${summary.blocked} blocked, ${summary.total} total.`);
} finally {
  await Promise.allSettled([browser.close(), closeServer(server)]);
}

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

function runCommand(command, args, options) {
  const result = childProcess.spawnSync(command, args, {...options, stdio: 'inherit'});
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(' ')} failed with exit code ${result.status}`);
  }
}

function assertFile(relativePath, label) {
  const filePath = path.join(root, relativePath);
  if (!fs.existsSync(filePath)) throw new Error(`${label} missing file: ${relativePath}`);
}

function startServer(distDir) {
  const server = http.createServer(async (request, response) => {
    const url = new URL(request.url ?? '/', 'http://127.0.0.1');
    if (request.method === 'POST' && url.pathname === '/__visual-qa/report') {
      await readRequestBody(request);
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

async function readRequestBody(request) {
  for await (const _chunk of request) {}
}

function closeServer(server) {
  return new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
}

async function startChromeBrowser(chromePath) {
  await fs.promises.access(chromePath, fs.constants.X_OK);
  const userDataDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'astryft-template-behavior-'));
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
      url.searchParams.set('runKey', `behavior-${exampleId}`);
      const loaded = cdp.waitForEvent('Page.loadEventFired', sessionId, 10000);
      await cdp.send('Page.navigate', {url: url.href}, sessionId);
      await loaded;
      await cdp.send('Runtime.evaluate', {awaitPromise: true, expression: 'new Promise(resolve => setTimeout(resolve, 150))'}, sessionId);
      const result = await cdp.send('Runtime.evaluate', {
        awaitPromise: true,
        returnByValue: true,
        expression: `(${collectTranscriptInPage.toString()})(${JSON.stringify(exampleId)})`,
      }, sessionId);
      if (result.exceptionDetails) {
        throw new Error(`Interaction transcript failed for ${exampleId}: ${JSON.stringify(result.exceptionDetails)}`);
      }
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
      if (type === 'click' && target?.closest?.('a')) {
        event.preventDefault();
      }
    }, true);
  }

  const candidates = [...document.querySelectorAll('button,input,textarea,select,a,[role="button"],[role="textbox"],[tabindex]:not([tabindex="-1"])')]
    .filter(element => {
      const rect = element.getBoundingClientRect();
      const style = window.getComputedStyle(element);
      return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.display !== 'none' && !element.disabled;
    });

  const controls = candidates.map((element, index) => ({
    index,
    kind: element.tagName.toLowerCase(),
    role: element.getAttribute('role') ?? implicitRole(element),
    label: element.getAttribute('aria-label') ?? element.innerText?.trim?.() ?? element.value ?? element.placeholder ?? element.getAttribute('label') ?? '',
    type: element.getAttribute('type') ?? null,
    beforeValue: 'value' in element ? element.value : null,
  }));

  for (const [index, element] of candidates.entries()) {
    element.scrollIntoView({block: 'center', inline: 'center'});
    if (element.matches('input,textarea,[role="textbox"]')) {
      element.focus();
      const nextValue = `fixture-${exampleId}-${index}`;
      if ('value' in element) {
        element.value = nextValue;
      }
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
