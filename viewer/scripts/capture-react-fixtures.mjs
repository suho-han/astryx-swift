import childProcess from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import os from 'node:os';
import zlib from 'node:zlib';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const viewerRoot = path.resolve(scriptDir, '..');
const repoRoot = path.resolve(viewerRoot, '..');
let renderParams = readJson(path.join(repoRoot, 'snapshots/manifest/render-params.json'));
let expectedWidth = renderParams.size.width * renderParams.scale;
let expectedHeight = renderParams.size.height * renderParams.scale;
const examplesManifest = readJson(path.join(repoRoot, 'snapshots/manifest/examples.json'));
const defaultOutputDir = path.join(repoRoot, 'artifacts/visual-qa/latest');
const defaultChromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

let outputDir = defaultOutputDir;

async function main() {
  const options = parseArgs(process.argv.slice(2));

  if (options.help) {
    printHelp();
    return;
  }

  const renderParamsOption = options.renderParams ?? options['render-params'];
  if (renderParamsOption) {
    renderParams = readJson(path.resolve(repoRoot, renderParamsOption));
    expectedWidth = renderParams.size.width * renderParams.scale;
    expectedHeight = renderParams.size.height * renderParams.scale;
  }

  const swiftSourceOption = options.swiftSource ?? options['swift-source'];
  outputDir = path.resolve(repoRoot, options.output ?? defaultOutputDir);
  const reactDir = path.join(outputDir, 'react');
  const swiftArtifactDir = path.join(outputDir, 'swift');
  const swiftSourceDir = path.resolve(repoRoot, swiftSourceOption ?? 'snapshots/out');
  const distDir = path.join(viewerRoot, 'dist');
  const chromePath = options.chrome ?? process.env.CHROME_PATH ?? defaultChromePath;
  const matrix = selectMatrix(options);

  if (matrix.length === 0) {
    throw new Error('No fixture captures selected.');
  }

  await fs.promises.rm(outputDir, {force: true, recursive: true});
  await fs.promises.mkdir(reactDir, {recursive: true});
  await fs.promises.mkdir(swiftArtifactDir, {recursive: true});

  if (!options.noBuild) {
    await runCommand('npm', ['run', 'build'], {cwd: viewerRoot});
  }

  await assertChrome(chromePath);

  const qaReports = new Map();
  const server = await startServer({distDir, qaReports});
  const browser = await startChromeBrowser(chromePath);
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const startedAt = new Date().toISOString();
  const results = [];

  try {
    for (const item of matrix) {
      results.push(await captureFixture({baseUrl, browser, item, qaReports, reactDir, swiftArtifactDir, swiftSourceDir}));
    }
  } finally {
    await Promise.allSettled([
      browser.close(),
      closeServer(server),
    ]);
  }

  const summary = summarize(results);
  const report = {
    generatedAt: new Date().toISOString(),
    startedAt,
    renderParams,
    expectedPNG: {width: expectedWidth, height: expectedHeight},
    outputDir: path.relative(repoRoot, outputDir),
    summary,
    results,
  };

  await fs.promises.writeFile(path.join(outputDir, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
  await fs.promises.writeFile(path.join(outputDir, 'index.html'), renderHtmlReport(report));

  console.log(`React visual QA captured ${summary.total} fixture(s): ${summary.ok} ok, ${summary.failed} failed.`);
  console.log(`Report: ${path.relative(repoRoot, path.join(outputDir, 'index.html'))}`);

  if (summary.failed > 0) {
    process.exitCode = 1;
  }
}

function parseArgs(args) {
  const parsed = {};
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === '--help' || arg === '-h') {
      parsed.help = true;
      continue;
    }
    if (arg === '--no-build') {
      parsed.noBuild = true;
      continue;
    }
    const key = arg.startsWith('--') ? arg.slice(2) : '';
    if (!key) {
      throw new Error(`Unexpected argument: ${arg}`);
    }
    const next = args[index + 1];
    if (!next || next.startsWith('--')) {
      throw new Error(`Missing value for ${arg}.`);
    }
    parsed[key] = next;
    index += 1;
  }
  return parsed;
}

function printHelp() {
  console.log(`Usage: node viewer/scripts/capture-react-fixtures.mjs [options]\n\nOptions:\n  --example <id>             Capture one manifest example.\n  --category <category>      Capture every manifest example in a category.\n  --themeVariant <variant>   Capture one theme variant; requires --scheme.\n  --scheme <light|dark>      Capture one rendering scheme; requires --themeVariant.\n  --limit <count>            Capture only the first count after filtering.\n  --output <path>            Evidence directory; defaults to artifacts/visual-qa/latest.\n  --render-params <path>     Render params JSON; defaults to snapshots/manifest/render-params.json.\n  --swift-source <path>      Swift PNG source directory; defaults to snapshots/out.\n  --chrome <path>            Chrome executable; defaults to macOS Google Chrome.\n  --no-build                 Reuse viewer/dist instead of running npm run build.\n`);
}

function selectMatrix(filters) {
  const selected = [];
  if ((filters.themeVariant && !filters.scheme) || (!filters.themeVariant && filters.scheme)) {
    throw new Error('--themeVariant and --scheme must be provided together.');
  }

  for (const example of examplesManifest.examples ?? []) {
    if (filters.example && example.id !== filters.example) {
      continue;
    }
    if (filters.category && example.category !== filters.category) {
      continue;
    }
    for (const pair of example.supportedPairs ?? []) {
      if (filters.themeVariant && (pair.themeVariant !== filters.themeVariant || pair.scheme !== filters.scheme)) {
        continue;
      }
      selected.push({example, pair, fileName: snapshotFileName(example, pair)});
    }
  }

  if (filters.example && !examplesManifest.examples.some(example => example.id === filters.example)) {
    throw new Error(`Unknown example: ${filters.example}.`);
  }

  const limit = filters.limit == null ? null : Number(filters.limit);
  if (limit != null) {
    if (!Number.isInteger(limit) || limit <= 0) {
      throw new Error('--limit must be a positive integer.');
    }
    return selected.slice(0, limit);
  }
  return selected;
}

async function captureFixture({baseUrl, browser, item, qaReports, reactDir, swiftArtifactDir, swiftSourceDir}) {
  const runKey = crypto.randomUUID();
  const reactPath = path.join(reactDir, item.fileName);
  const swiftSourcePath = path.join(swiftSourceDir, item.fileName);
  const swiftArtifactPath = path.join(swiftArtifactDir, item.fileName);
  const url = new URL('/fixture.html', baseUrl);
  url.searchParams.set('example', item.example.id);
  url.searchParams.set('themeVariant', item.pair.themeVariant);
  url.searchParams.set('scheme', item.pair.scheme);
  url.searchParams.set('runKey', runKey);

  const result = {
    id: item.example.id,
    component: item.example.component,
    pair: `${item.pair.themeVariant}:${item.pair.scheme}`,
    themeVariant: item.pair.themeVariant,
    scheme: item.pair.scheme,
    fileName: item.fileName,
    reactPNG: path.relative(repoRoot, reactPath),
    swiftPNG: path.relative(repoRoot, swiftArtifactPath),
    ok: true,
    errors: [],
  };

  if (!fs.existsSync(swiftSourcePath)) {
    result.ok = false;
    result.errors.push(`Missing Swift snapshot ${path.relative(repoRoot, swiftSourcePath)}.`);
  } else {
    await fs.promises.copyFile(swiftSourcePath, swiftArtifactPath);
  }

  await browser.capture(url.href, reactPath);

  const fixtureReport = await waitForReport(qaReports, runKey);
  if (!fixtureReport) {
    result.ok = false;
    result.errors.push('React fixture did not report render status.');
  } else if (fixtureReport.status !== 'ok') {
    result.ok = false;
    result.errors.push(`React fixture error: ${JSON.stringify(fixtureReport.errors ?? fixtureReport.error ?? fixtureReport)}`);
  }

  validatePngFile(reactPath, 'React PNG', result);
  if (fs.existsSync(swiftArtifactPath)) {
    validatePngFile(swiftArtifactPath, 'Swift PNG', result);
    result.diff = comparePngFiles(reactPath, swiftArtifactPath, result);
  }

  if (result.errors.length > 0) {
    result.ok = false;
  }
  return result;
}

function validatePngFile(filePath, label, result) {
  try {
    const png = readPngInfo(filePath);
    result[`${label.startsWith('React') ? 'react' : 'swift'}Dimensions`] = {width: png.width, height: png.height};
    if (png.width !== expectedWidth || png.height !== expectedHeight) {
      result.errors.push(`${label} dimensions ${png.width}x${png.height} do not match expected ${expectedWidth}x${expectedHeight}.`);
    }
  } catch (error) {
    result.errors.push(`${label} validation failed: ${error.message}`);
  }
}

function comparePngFiles(reactPath, swiftPath, result) {
  try {
    const react = decodePng(reactPath);
    const swift = decodePng(swiftPath);
    if (react.width !== swift.width || react.height !== swift.height) {
      return {available: false, reason: 'PNG dimensions differ.'};
    }

    let changedPixels = 0;
    let totalDelta = 0;
    let maxDelta = 0;
    const pixels = react.width * react.height;
    for (let offset = 0; offset < react.rgba.length; offset += 4) {
      const delta = Math.abs(react.rgba[offset] - swift.rgba[offset])
        + Math.abs(react.rgba[offset + 1] - swift.rgba[offset + 1])
        + Math.abs(react.rgba[offset + 2] - swift.rgba[offset + 2])
        + Math.abs(react.rgba[offset + 3] - swift.rgba[offset + 3]);
      if (delta > 0) {
        changedPixels += 1;
      }
      totalDelta += delta;
      maxDelta = Math.max(maxDelta, delta);
    }

    return {
      available: true,
      changedPixels,
      changedRatio: Number((changedPixels / pixels).toFixed(6)),
      meanChannelDelta: Number((totalDelta / (pixels * 4)).toFixed(4)),
      maxPixelDelta: maxDelta,
    };
  } catch (error) {
    result.errors.push(`PNG diff failed: ${error.message}`);
    return {available: false, reason: error.message};
  }
}

function readPngInfo(filePath) {
  const bytes = fs.readFileSync(filePath);
  assertPngSignature(bytes);
  if (bytes.toString('ascii', 12, 16) !== 'IHDR') {
    throw new Error('IHDR chunk is missing.');
  }
  return {
    width: bytes.readUInt32BE(16),
    height: bytes.readUInt32BE(20),
    bitDepth: bytes[24],
    colorType: bytes[25],
  };
}

function decodePng(filePath) {
  const bytes = fs.readFileSync(filePath);
  const info = readPngInfo(filePath);
  if (info.bitDepth !== 8 || ![2, 6].includes(info.colorType)) {
    throw new Error(`${path.basename(filePath)} uses unsupported PNG format bitDepth=${info.bitDepth} colorType=${info.colorType}.`);
  }

  const channels = info.colorType === 6 ? 4 : 3;
  const stride = info.width * channels;
  const idatChunks = [];
  let offset = 8;
  while (offset < bytes.length) {
    const length = bytes.readUInt32BE(offset);
    const type = bytes.toString('ascii', offset + 4, offset + 8);
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    if (type === 'IDAT') {
      idatChunks.push(bytes.subarray(dataStart, dataEnd));
    }
    if (type === 'IEND') {
      break;
    }
    offset = dataEnd + 4;
  }

  const inflated = zlib.inflateSync(Buffer.concat(idatChunks));
  const raw = Buffer.alloc(info.height * stride);
  let sourceOffset = 0;
  for (let y = 0; y < info.height; y += 1) {
    const filter = inflated[sourceOffset];
    sourceOffset += 1;
    const rowStart = y * stride;
    for (let x = 0; x < stride; x += 1) {
      const value = inflated[sourceOffset + x];
      const left = x >= channels ? raw[rowStart + x - channels] : 0;
      const up = y > 0 ? raw[rowStart + x - stride] : 0;
      const upLeft = y > 0 && x >= channels ? raw[rowStart + x - stride - channels] : 0;
      raw[rowStart + x] = unfilter(value, filter, left, up, upLeft);
    }
    sourceOffset += stride;
  }

  const rgba = Buffer.alloc(info.width * info.height * 4);
  if (channels === 4) {
    raw.copy(rgba);
  } else {
    for (let source = 0, target = 0; source < raw.length; source += 3, target += 4) {
      rgba[target] = raw[source];
      rgba[target + 1] = raw[source + 1];
      rgba[target + 2] = raw[source + 2];
      rgba[target + 3] = 255;
    }
  }
  return {width: info.width, height: info.height, rgba};
}

function unfilter(value, filter, left, up, upLeft) {
  switch (filter) {
    case 0:
      return value;
    case 1:
      return (value + left) & 0xff;
    case 2:
      return (value + up) & 0xff;
    case 3:
      return (value + Math.floor((left + up) / 2)) & 0xff;
    case 4:
      return (value + paeth(left, up, upLeft)) & 0xff;
    default:
      throw new Error(`Unsupported PNG filter ${filter}.`);
  }
}

function paeth(left, up, upLeft) {
  const prediction = left + up - upLeft;
  const leftDistance = Math.abs(prediction - left);
  const upDistance = Math.abs(prediction - up);
  const upLeftDistance = Math.abs(prediction - upLeft);
  if (leftDistance <= upDistance && leftDistance <= upLeftDistance) {
    return left;
  }
  return upDistance <= upLeftDistance ? up : upLeft;
}

function assertPngSignature(bytes) {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length < signature.length || !signature.every((byte, index) => bytes[index] === byte)) {
    throw new Error('PNG signature mismatch.');
  }
}

async function startServer({distDir, qaReports}) {
  const server = http.createServer(async (request, response) => {
    try {
      if (request.method === 'POST' && request.url === '/__visual-qa/report') {
        const body = await readRequestBody(request);
        const payload = JSON.parse(body || '{}');
        if (payload.runKey) {
          qaReports.set(payload.runKey, payload);
        }
        send(response, 204, '', 'text/plain');
        return;
      }

      if (request.method !== 'GET' && request.method !== 'HEAD') {
        send(response, 405, 'Method not allowed', 'text/plain');
        return;
      }

      const requestUrl = new URL(request.url ?? '/', 'http://127.0.0.1');
      const pathname = requestUrl.pathname === '/' ? '/index.html' : requestUrl.pathname;
      const relative = decodeURIComponent(pathname).replace(/^\/+/, '');
      const filePath = path.resolve(distDir, relative);
      if (!filePath.startsWith(`${distDir}${path.sep}`) && filePath !== distDir) {
        send(response, 403, 'Forbidden', 'text/plain');
        return;
      }

      const stat = await fs.promises.stat(filePath);
      if (!stat.isFile()) {
        send(response, 404, 'Not found', 'text/plain');
        return;
      }
      response.writeHead(200, {'content-type': contentType(filePath), 'cache-control': 'no-store'});
      if (request.method === 'HEAD') {
        response.end();
      } else {
        fs.createReadStream(filePath).pipe(response);
      }
    } catch (error) {
      if (error.code === 'ENOENT') {
        send(response, 404, 'Not found', 'text/plain');
      } else {
        send(response, 500, error.message, 'text/plain');
      }
    }
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      server.off('error', reject);
      resolve();
    });
  });
  return server;
}

function contentType(filePath) {
  switch (path.extname(filePath)) {
    case '.html': return 'text/html; charset=utf-8';
    case '.js': return 'text/javascript; charset=utf-8';
    case '.css': return 'text/css; charset=utf-8';
    case '.json': return 'application/json; charset=utf-8';
    case '.png': return 'image/png';
    case '.svg': return 'image/svg+xml';
    default: return 'application/octet-stream';
  }
}

function send(response, status, body, type) {
  response.writeHead(status, {'content-type': type, 'cache-control': 'no-store'});
  response.end(body);
}

async function readRequestBody(request) {
  const chunks = [];
  for await (const chunk of request) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

async function waitForReport(qaReports, runKey) {
  const deadline = Date.now() + 3000;
  while (Date.now() < deadline) {
    const report = qaReports.get(runKey);
    if (report) {
      return report;
    }
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  return null;
}

async function closeServer(server) {
  await new Promise((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
  });
}

async function assertChrome(chromePath) {
  await fs.promises.access(chromePath, fs.constants.X_OK);
}

async function startChromeBrowser(chromePath) {
  const userDataDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'astryft-visual-qa-'));
  const child = childProcess.spawn(chromePath, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-dev-shm-usage',
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    `--window-size=${renderParams.size.width},${renderParams.size.height}`,
    'about:blank',
  ], {cwd: viewerRoot, stdio: ['ignore', 'ignore', 'pipe']});

  const wsUrl = await waitForDevToolsUrl(child);
  const cdp = await CdpConnection.connect(wsUrl);
  const {targetId} = await cdp.send('Target.createTarget', {url: 'about:blank'});
  const {sessionId} = await cdp.send('Target.attachToTarget', {targetId, flatten: true});

  await cdp.send('Page.enable', {}, sessionId);
  await cdp.send('Runtime.enable', {}, sessionId);
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    deviceScaleFactor: renderParams.scale,
    height: renderParams.size.height,
    mobile: false,
    width: renderParams.size.width,
  }, sessionId);

  return {
    async capture(url, filePath) {
      const loaded = cdp.waitForEvent('Page.loadEventFired', sessionId, 10000);
      await cdp.send('Page.navigate', {url}, sessionId);
      await loaded;
      await cdp.send('Runtime.evaluate', {
        awaitPromise: true,
        expression: 'new Promise(resolve => setTimeout(resolve, 150))',
      }, sessionId);
      const screenshot = await cdp.send('Page.captureScreenshot', {
        captureBeyondViewport: false,
        format: 'png',
        fromSurface: true,
      }, sessionId);
      await fs.promises.writeFile(filePath, Buffer.from(screenshot.data, 'base64'));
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
  static async connect(wsUrl) {
    const socket = await WebSocketConnection.connect(wsUrl);
    return new CdpConnection(socket);
  }

  constructor(socket) {
    this.socket = socket;
    this.nextId = 1;
    this.pending = new Map();
    this.waiters = [];
    this.socket.onMessage(message => this.handleMessage(message));
    this.socket.onClose(() => {
      for (const {reject} of this.pending.values()) {
        reject(new Error('CDP connection closed.'));
      }
      this.pending.clear();
      for (const waiter of this.waiters) {
        waiter.reject(new Error('CDP connection closed.'));
      }
      this.waiters = [];
    });
  }

  send(method, params = {}, sessionId = undefined) {
    const id = this.nextId;
    this.nextId += 1;
    const message = sessionId == null ? {id, method, params} : {id, method, params, sessionId};
    this.socket.send(JSON.stringify(message));
    return new Promise((resolve, reject) => {
      this.pending.set(id, {resolve, reject});
    });
  }

  waitForEvent(method, sessionId, timeoutMs) {
    return new Promise((resolve, reject) => {
      const waiter = {
        method,
        reject,
        resolve,
        sessionId,
        timeout: setTimeout(() => {
          this.waiters = this.waiters.filter(candidate => candidate !== waiter);
          reject(new Error(`Timed out waiting for CDP event ${method}.`));
        }, timeoutMs),
      };
      this.waiters.push(waiter);
    });
  }

  handleMessage(message) {
    const payload = JSON.parse(message);
    if (payload.id != null) {
      const pending = this.pending.get(payload.id);
      if (!pending) {
        return;
      }
      this.pending.delete(payload.id);
      if (payload.error) {
        pending.reject(new Error(payload.error.message ?? JSON.stringify(payload.error)));
      } else {
        pending.resolve(payload.result ?? {});
      }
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
    this.socket.close();
  }
}

class WebSocketConnection {
  static connect(wsUrl) {
    return new Promise((resolve, reject) => {
      const url = new URL(wsUrl);
      const socket = net.connect(Number(url.port), url.hostname);
      const key = crypto.randomBytes(16).toString('base64');
      let handshake = Buffer.alloc(0);

      socket.once('error', reject);
      socket.once('connect', () => {
        socket.write([
          `GET ${url.pathname}${url.search} HTTP/1.1`,
          `Host: ${url.host}`,
          'Upgrade: websocket',
          'Connection: Upgrade',
          `Sec-WebSocket-Key: ${key}`,
          'Sec-WebSocket-Version: 13',
          '',
          '',
        ].join('\r\n'));
      });

      socket.on('data', function onHandshake(chunk) {
        handshake = Buffer.concat([handshake, chunk]);
        const headerEnd = handshake.indexOf('\r\n\r\n');
        if (headerEnd === -1) {
          return;
        }
        const header = handshake.subarray(0, headerEnd).toString('utf8');
        if (!header.startsWith('HTTP/1.1 101')) {
          reject(new Error(`WebSocket handshake failed: ${header}`));
          socket.destroy();
          return;
        }
        socket.off('data', onHandshake);
        socket.off('error', reject);
        const connection = new WebSocketConnection(socket);
        const remainder = handshake.subarray(headerEnd + 4);
        if (remainder.length > 0) {
          connection.receive(remainder);
        }
        resolve(connection);
      });
    });
  }

  constructor(socket) {
    this.socket = socket;
    this.buffer = Buffer.alloc(0);
    this.fragments = [];
    this.messageHandlers = [];
    this.closeHandlers = [];
    this.socket.on('data', chunk => this.receive(chunk));
    this.socket.on('close', () => {
      for (const handler of this.closeHandlers) {
        handler();
      }
    });
  }

  onMessage(handler) {
    this.messageHandlers.push(handler);
  }

  onClose(handler) {
    this.closeHandlers.push(handler);
  }

  send(message) {
    const payload = Buffer.from(message);
    const mask = crypto.randomBytes(4);
    let header;
    if (payload.length < 126) {
      header = Buffer.from([0x81, 0x80 | payload.length]);
    } else if (payload.length <= 0xffff) {
      header = Buffer.alloc(4);
      header[0] = 0x81;
      header[1] = 0x80 | 126;
      header.writeUInt16BE(payload.length, 2);
    } else {
      header = Buffer.alloc(10);
      header[0] = 0x81;
      header[1] = 0x80 | 127;
      header.writeBigUInt64BE(BigInt(payload.length), 2);
    }
    const masked = Buffer.alloc(payload.length);
    for (let index = 0; index < payload.length; index += 1) {
      masked[index] = payload[index] ^ mask[index % 4];
    }
    this.socket.write(Buffer.concat([header, mask, masked]));
  }

  receive(chunk) {
    this.buffer = Buffer.concat([this.buffer, chunk]);
    while (this.buffer.length >= 2) {
      const first = this.buffer[0];
      const second = this.buffer[1];
      const fin = (first & 0x80) !== 0;
      const opcode = first & 0x0f;
      const masked = (second & 0x80) !== 0;
      let length = second & 0x7f;
      let offset = 2;

      if (length === 126) {
        if (this.buffer.length < offset + 2) {
          return;
        }
        length = this.buffer.readUInt16BE(offset);
        offset += 2;
      } else if (length === 127) {
        if (this.buffer.length < offset + 8) {
          return;
        }
        const bigLength = this.buffer.readBigUInt64BE(offset);
        if (bigLength > BigInt(Number.MAX_SAFE_INTEGER)) {
          throw new Error('WebSocket frame is too large.');
        }
        length = Number(bigLength);
        offset += 8;
      }

      let mask;
      if (masked) {
        if (this.buffer.length < offset + 4) {
          return;
        }
        mask = this.buffer.subarray(offset, offset + 4);
        offset += 4;
      }

      if (this.buffer.length < offset + length) {
        return;
      }

      let payload = this.buffer.subarray(offset, offset + length);
      this.buffer = this.buffer.subarray(offset + length);

      if (masked) {
        const unmasked = Buffer.alloc(payload.length);
        for (let index = 0; index < payload.length; index += 1) {
          unmasked[index] = payload[index] ^ mask[index % 4];
        }
        payload = unmasked;
      }

      if (opcode === 0x8) {
        this.socket.end();
        return;
      }
      if (opcode === 0x9) {
        this.sendControlFrame(0x0a, payload);
        continue;
      }
      if (opcode === 0x1 || opcode === 0x0) {
        this.fragments.push(payload);
        if (fin) {
          const message = Buffer.concat(this.fragments).toString('utf8');
          this.fragments = [];
          for (const handler of this.messageHandlers) {
            handler(message);
          }
        }
      }
    }
  }

  sendControlFrame(opcode, payload) {
    const mask = crypto.randomBytes(4);
    const header = Buffer.from([0x80 | opcode, 0x80 | payload.length]);
    const masked = Buffer.alloc(payload.length);
    for (let index = 0; index < payload.length; index += 1) {
      masked[index] = payload[index] ^ mask[index % 4];
    }
    this.socket.write(Buffer.concat([header, mask, masked]));
  }

  close() {
    this.socket.end();
  }
}
function runCommand(command, args, {cwd}) {
  return new Promise((resolve, reject) => {
    const child = childProcess.spawn(command, args, {cwd, stdio: ['ignore', 'pipe', 'pipe']});
    const stdout = [];
    const stderr = [];
    child.stdout.on('data', chunk => stdout.push(chunk));
    child.stderr.on('data', chunk => stderr.push(chunk));
    child.on('error', reject);
    child.on('close', code => {
      const output = Buffer.concat([...stdout, ...stderr]).toString('utf8').trim();
      if (code === 0) {
        resolve(output);
      } else {
        reject(new Error(`${command} ${args.join(' ')} failed with exit ${code}.\n${output}`));
      }
    });
  });
}

function summarize(results) {
  const ok = results.filter(result => result.ok).length;
  return {total: results.length, ok, failed: results.length - ok};
}

function renderHtmlReport(report) {
  const rows = report.results.map(result => `
      <article class="result" data-ok="${result.ok}">
        <h2>${escapeHtml(result.id)} — ${escapeHtml(result.pair)}</h2>
        <p><strong>${result.ok ? 'OK' : 'FAILED'}</strong>${result.errors.length ? `: ${escapeHtml(result.errors.join(' '))}` : ''}</p>
        ${renderDiff(result.diff)}
        <div class="images">
          <figure><figcaption>React</figcaption><img src="${escapeAttribute(path.relative(path.dirname(path.join(outputDir, 'index.html')), path.join(repoRoot, result.reactPNG)))}" /></figure>
          <figure><figcaption>Swift</figcaption><img src="${escapeAttribute(path.relative(path.dirname(path.join(outputDir, 'index.html')), path.join(repoRoot, result.swiftPNG)))}" /></figure>
        </div>
      </article>`).join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Astryft visual QA report</title>
  <style>
    body { font: 14px/1.4 system-ui, sans-serif; margin: 24px; background: #f5f5f5; color: #171717; }
    h1 { margin-bottom: 0; }
    .summary { margin: 8px 0 24px; }
    .result { background: white; border: 1px solid #d4d4d4; border-radius: 12px; margin-bottom: 24px; padding: 16px; }
    .result[data-ok="false"] { border-color: #e33f4a; }
    .images { display: grid; gap: 16px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
    figure { margin: 0; }
    figcaption { font-weight: 700; margin-bottom: 8px; }
    img { background: #eee; border: 1px solid #d4d4d4; display: block; max-width: 100%; }
    code { background: #eee; border-radius: 4px; padding: 2px 4px; }
  </style>
</head>
<body>
  <h1>Astryft visual QA report</h1>
  <p class="summary">${report.summary.ok}/${report.summary.total} captures passed PNG and render checks. Expected PNG size: ${report.expectedPNG.width}×${report.expectedPNG.height}.</p>
  <p>Machine report: <code>report.json</code></p>
  ${rows}
</body>
</html>
`;
}

function renderDiff(diff) {
  if (!diff) {
    return '';
  }
  if (!diff.available) {
    return `<p>Diff unavailable: ${escapeHtml(diff.reason ?? 'unknown')}</p>`;
  }
  return `<p>Pixel evidence: ${diff.changedPixels} changed pixels (${diff.changedRatio}), mean channel delta ${diff.meanChannelDelta}, max pixel delta ${diff.maxPixelDelta}.</p>`;
}

function snapshotFileName(example, pair) {
  return renderParams.filenameContract
    .replace('<id>', example.id)
    .replace('<themeVariant>', pair.themeVariant)
    .replace('<scheme>', pair.scheme);
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function escapeAttribute(value) {
  return escapeHtml(value).replaceAll(path.sep, '/');
}

await main();
