import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';

const contentTypes = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.png', 'image/png'],
  ['.svg', 'image/svg+xml'],
  ['.ico', 'image/x-icon'],
]);

export async function createStaticServer({root, fallback = 'index.html'} = {}) {
  if (!root) {
    throw new Error('createStaticServer requires a root directory');
  }
  const resolvedRoot = path.resolve(root);
  const server = http.createServer((request, response) => {
    const requestURL = new URL(request.url ?? '/', 'http://127.0.0.1');
    const decodedPath = decodeURIComponent(requestURL.pathname);
    const normalizedPath = path.normalize(decodedPath).replace(/^[/\\]+/, '');
    const candidatePath = path.resolve(resolvedRoot, normalizedPath || fallback);
    const insideRoot = candidatePath === resolvedRoot || candidatePath.startsWith(`${resolvedRoot}${path.sep}`);
    const filePath = insideRoot && fs.existsSync(candidatePath) && fs.statSync(candidatePath).isFile()
      ? candidatePath
      : path.join(resolvedRoot, fallback);

    if (!filePath.startsWith(resolvedRoot) || !fs.existsSync(filePath)) {
      response.writeHead(404);
      response.end('Not found');
      return;
    }

    response.writeHead(200, {
      'content-type': contentTypes.get(path.extname(filePath)) ?? 'application/octet-stream',
      'cache-control': 'no-store',
    });
    fs.createReadStream(filePath).pipe(response);
  });

  const port = await getFreePort();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => {
      server.off('error', reject);
      resolve();
    });
  });

  return {
    origin: `http://127.0.0.1:${port}`,
    close: () => new Promise(resolve => server.close(resolve)),
  };
}

export async function launchChrome({url, executable = process.env.CHROME_BIN, headless = true} = {}) {
  if (typeof WebSocket === 'undefined') {
    throw new Error('This script requires a Node runtime with global WebSocket support.');
  }
  const chromePath = executable || findChromeExecutable();
  const debuggingPort = await getFreePort();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'astryft-viewer-chrome-'));
  const args = [
    `--remote-debugging-port=${debuggingPort}`,
    `--user-data-dir=${userDataDir}`,
    '--disable-background-networking',
    '--disable-default-apps',
    '--disable-extensions',
    '--disable-gpu',
    '--disable-sync',
    '--no-first-run',
    '--no-default-browser-check',
    '--window-size=1280,900',
  ];
  if (headless) {
    args.push('--headless=new');
  }
  if (process.platform === 'linux') {
    args.push('--no-sandbox');
  }
  if (url) {
    args.push(url);
  }

  const processHandle = spawn(chromePath, args, {stdio: ['ignore', 'pipe', 'pipe']});
  let stderr = '';
  processHandle.stderr.on('data', chunk => {
    stderr += chunk.toString();
  });

  const close = async () => {
    if (!processHandle.killed) {
      processHandle.kill('SIGTERM');
    }
    await new Promise(resolve => processHandle.once('close', resolve));
    fs.rmSync(userDataDir, {recursive: true, force: true});
  };

  try {
    await waitFor(async () => {
      const response = await fetch(`http://127.0.0.1:${debuggingPort}/json/version`);
      return response.ok;
    }, {timeoutMS: 8000, label: 'Chrome DevTools startup'});
  } catch (error) {
    await close();
    throw new Error(`${error.message}\nChrome stderr:\n${stderr}`);
  }

  return {debuggingPort, close};
}

export async function connectToPage({debuggingPort}) {
  const targets = await waitFor(async () => {
    const response = await fetch(`http://127.0.0.1:${debuggingPort}/json/list`);
    if (!response.ok) {
      return null;
    }
    const list = await response.json();
    return list.find(target => target.type === 'page' && target.webSocketDebuggerUrl) ?? null;
  }, {timeoutMS: 8000, label: 'Chrome page target'});

  return new CDPSession(targets.webSocketDebuggerUrl);
}

export async function createBrowserHarness({root, path: route = '/'} = {}) {
  const server = await createStaticServer({root});
  const browser = await launchChrome({url: `${server.origin}${route}`});
  const page = await connectToPage({debuggingPort: browser.debuggingPort});
  await page.send('Runtime.enable');
  await page.send('Page.enable');
  await waitForFunction(page, () => document.readyState === 'complete' || document.readyState === 'interactive', {label: 'document readiness'});

  return {
    origin: server.origin,
    page,
    close: async () => {
      await page.close();
      await browser.close();
      await server.close();
    },
  };
}

export async function waitForFunction(page, fn, {timeoutMS = 5000, intervalMS = 100, label = 'condition'} = {}, ...args) {
  return waitFor(async () => {
    const result = await evaluate(page, fn, ...args);
    return result || null;
  }, {timeoutMS, intervalMS, label});
}

export async function evaluate(page, fn, ...args) {
  const expression = `(${fn})(${args.map(arg => JSON.stringify(arg)).join(',')})`;
  const result = await page.send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.text ?? 'Evaluation failed');
  }
  return result.result?.value;
}

export async function pressKey(page, key) {
  const codeByKey = {
    ArrowDown: 40,
    ArrowUp: 38,
    Home: 36,
    End: 35,
    Enter: 13,
    ' ': 32,
  };
  const windowsVirtualKeyCode = codeByKey[key] ?? key.charCodeAt(0);
  await page.send('Input.dispatchKeyEvent', {type: 'keyDown', key, code: key === ' ' ? 'Space' : key, windowsVirtualKeyCode});
  await page.send('Input.dispatchKeyEvent', {type: 'keyUp', key, code: key === ' ' ? 'Space' : key, windowsVirtualKeyCode});
}

export async function waitFor(fn, {timeoutMS = 5000, intervalMS = 100, label = 'condition'} = {}) {
  const started = Date.now();
  let lastError;
  while (Date.now() - started < timeoutMS) {
    try {
      const result = await fn();
      if (result) {
        return result;
      }
    } catch (error) {
      lastError = error;
    }
    await new Promise(resolve => setTimeout(resolve, intervalMS));
  }
  throw new Error(`Timed out waiting for ${label}${lastError ? `: ${lastError.message}` : ''}`);
}

class CDPSession {
  constructor(url) {
    this.nextID = 1;
    this.pending = new Map();
    this.socket = new WebSocket(url);
    this.opened = new Promise((resolve, reject) => {
      this.socket.addEventListener('open', resolve, {once: true});
      this.socket.addEventListener('error', reject, {once: true});
    });
    this.socket.addEventListener('message', event => {
      const payload = JSON.parse(event.data);
      if (!payload.id || !this.pending.has(payload.id)) {
        return;
      }
      const {resolve, reject} = this.pending.get(payload.id);
      this.pending.delete(payload.id);
      if (payload.error) {
        reject(new Error(payload.error.message));
      } else {
        resolve(payload.result ?? {});
      }
    });
    this.socket.addEventListener('close', () => {
      for (const {reject} of this.pending.values()) {
        reject(new Error('CDP socket closed'));
      }
      this.pending.clear();
    });
  }

  async send(method, params = {}) {
    await this.opened;
    const id = this.nextID++;
    const message = JSON.stringify({id, method, params});
    const result = new Promise((resolve, reject) => {
      this.pending.set(id, {resolve, reject});
    });
    this.socket.send(message);
    return result;
  }

  async close() {
    await this.opened.catch(() => undefined);
    this.socket.close();
  }
}

function findChromeExecutable() {
  const candidates = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ];
  const match = candidates.find(candidate => fs.existsSync(candidate));
  if (!match) {
    throw new Error('Unable to find Chrome. Set CHROME_BIN to a Chromium-based browser executable.');
  }
  return match;
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      server.close(() => resolve(address.port));
    });
  });
}
