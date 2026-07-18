import childProcess from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const viewerRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = path.resolve(viewerRoot, '..');
const distDir = path.join(viewerRoot, 'dist');
const artifactsRoot = path.join(repoRoot, 'artifacts/readiness');
const a11yReportPath = path.join(artifactsRoot, 'landing-a11y/report.json');
const responsiveDir = path.join(artifactsRoot, 'landing-responsive');
const errors = [];
const checks = [];

function record(name, passed, detail) {
  checks.push({name, status: passed ? 'passed' : 'failed', detail});
  if (!passed) {
    errors.push(`${name}: ${detail}`);
  }
}

function readText(relativePath) {
  return fs.readFileSync(path.join(viewerRoot, relativePath), 'utf8');
}

function assertSourceContracts() {
  const mainSource = readText('src/main.jsx');
  const compareSource = readText('src/compare.jsx');
  const landingSource = readText('src/landing.jsx');
  const sharedSource = readText('src/shared.jsx');
  const landingCSS = readText('src/landing.css');
  const indexHTML = readText('index.html');

  record('router uses lazy compare split', mainSource.includes("lazy(() => import('./compare.jsx'))"), 'main.jsx must lazy-load compare.jsx');
  record('router reads Vite BASE_URL', mainSource.includes('import.meta.env.BASE_URL'), 'main.jsx must route relative to Vite base');
  record('landing bundle avoids examples import', !mainSource.includes('examples.jsx') && !mainSource.includes('import.meta.glob') && !mainSource.includes('snapshotFileName'), 'main.jsx must not eagerly import comparison fixtures or snapshots');
  record('compare owns fixture imports', compareSource.includes("import {reactExamples} from './examples.jsx'") && compareSource.includes("import.meta.glob('../../snapshots/out/*.png'"), 'compare.jsx must retain examples and snapshot glob imports');
  record('landing has canonical install URL', landingSource.includes('https://github.com/suho-han/astryx-swift.git') && landingSource.includes('branch: "main"'), 'landing install snippet must use canonical branch form');
  record('landing has exact Swift Button example', landingSource.includes('Astryft.Button(label: "Continue", action: {})'), 'landing must include exact Button example');
  record('landing has GitHub docs links', `${landingSource}\n${sharedSource}`.includes('/blob/main/docs/getting-started.md') && `${landingSource}\n${sharedSource}`.includes('/blob/main/README.md'), 'landing must link to GitHub docs');
  record('landing exposes compare route link', `${landingSource}\n${sharedSource}`.includes('/compare'), 'landing must link to /compare');
  record('landing CSS is scoped', landingCSS.includes('.landing-page') && landingCSS.includes('.landing-card') && landingCSS.includes(':focus-visible') && landingCSS.includes('@media (max-width: 760px)'), 'landing CSS must be scoped, responsive, and keyboard-visible');
  record('index keeps single app entry', indexHTML.includes('/src/main.jsx'), 'index.html must keep Vite app entry');
}

function builtBasePath() {
  const indexPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexPath)) {
    record('dist exists', false, 'viewer/dist/index.html missing; run npm run build before validate:landing');
    return '/';
  }
  const indexHTML = fs.readFileSync(indexPath, 'utf8');
  const assetMatch = indexHTML.match(/(?:src|href)="([^"]*\/assets\/[^"#?]+)/);
  if (!assetMatch) {
    record('built asset references exist', false, 'dist/index.html has no Vite asset references');
    return '/';
  }
  const assetPath = assetMatch[1];
  if (!assetPath.startsWith('/')) {
    return '/';
  }
  const marker = '/assets/';
  const markerIndex = assetPath.indexOf(marker);
  const prefix = markerIndex <= 0 ? '/' : assetPath.slice(0, markerIndex + 1);
  return prefix.endsWith('/') ? prefix : `${prefix}/`;
}

function assertBuiltContracts(basePath) {
  const indexHTML = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
  const scriptMatch = indexHTML.match(/<script[^>]+type="module"[^>]+src="([^"]+)"/);
  record('built app script exists', Boolean(scriptMatch), 'dist/index.html must include module script');
  record('built index does not preload compare bundle', !indexHTML.includes('compare-'), 'dist/index.html must not eagerly reference compare route chunks');
  if (!scriptMatch) {
    return;
  }
  const scriptPath = path.join(distDir, scriptMatch[1].replace(basePath, '').replace(/^\//, ''));
  record('built app script file exists', fs.existsSync(scriptPath), `missing built entry ${scriptPath}`);
}

const mimeTypes = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.png', 'image/png'],
  ['.svg', 'image/svg+xml'],
  ['.json', 'application/json; charset=utf-8'],
]);

function startStaticServer(basePath) {
  const server = http.createServer((request, response) => {
    const url = new URL(request.url ?? '/', 'http://127.0.0.1');
    let pathname = decodeURIComponent(url.pathname);
    if (basePath !== '/' && pathname.startsWith(basePath)) {
      pathname = `/${pathname.slice(basePath.length)}`;
    }
    const relativePath = pathname === '/' ? 'index.html' : pathname.replace(/^\//, '');
    const absolutePath = path.resolve(distDir, relativePath);
    const insideDist = absolutePath === distDir || absolutePath.startsWith(`${distDir}${path.sep}`);
    const hasExtension = path.extname(absolutePath) !== '';
    const filePath = insideDist && fs.existsSync(absolutePath) && fs.statSync(absolutePath).isFile()
      ? absolutePath
      : hasExtension
        ? null
        : path.join(distDir, 'index.html');

    if (!filePath) {
      response.writeHead(404);
      response.end('Not found');
      return;
    }

    response.writeHead(200, {'content-type': mimeTypes.get(path.extname(filePath)) ?? 'application/octet-stream'});
    fs.createReadStream(filePath).pipe(response);
  });

  return new Promise(resolve => {
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      resolve({server, origin: `http://127.0.0.1:${address.port}`});
    });
  });
}

function findChromeExecutable() {
  const candidates = [
    process.env.CHROME_BIN,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  return candidates.find(candidate => fs.existsSync(candidate));
}

function launchChrome() {
  const chromePath = findChromeExecutable();
  if (!chromePath) {
    throw new Error('No Chrome/Chromium executable found; set CHROME_BIN for CDP landing validation.');
  }
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'astryft-landing-chrome-'));
  const browser = childProcess.spawn(chromePath, [
    '--headless=new',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--no-first-run',
    '--no-default-browser-check',
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    '--window-size=1366,900',
    'about:blank',
  ], {stdio: ['ignore', 'ignore', 'pipe']});

  const wsPromise = new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Timed out waiting for Chrome DevTools endpoint.')), 10000);
    browser.stderr.on('data', chunk => {
      const text = chunk.toString('utf8');
      const match = text.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match) {
        clearTimeout(timeout);
        resolve(match[1]);
      }
    });
    browser.on('exit', code => reject(new Error(`Chrome exited before DevTools endpoint was available (code ${code}).`)));
  });

  return {browser, userDataDir, wsPromise};
}

class CdpSession {
  constructor(webSocketURL) {
    this.webSocket = new WebSocket(webSocketURL);
    this.nextID = 1;
    this.pending = new Map();
    this.events = [];
    this.webSocket.addEventListener('message', event => {
      const message = JSON.parse(event.data);
      if (message.id && this.pending.has(message.id)) {
        const {resolve, reject} = this.pending.get(message.id);
        this.pending.delete(message.id);
        if (message.error) {
          reject(new Error(message.error.message));
        } else {
          resolve(message.result ?? {});
        }
        return;
      }
      if (message.method) {
        this.events.push(message);
      }
    });
    this.opened = new Promise((resolve, reject) => {
      this.webSocket.addEventListener('open', resolve, {once: true});
      this.webSocket.addEventListener('error', reject, {once: true});
    });
  }

  async send(method, params = {}) {
    await this.opened;
    const id = this.nextID++;
    const promise = new Promise((resolve, reject) => this.pending.set(id, {resolve, reject}));
    this.webSocket.send(JSON.stringify({id, method, params}));
    return promise;
  }

  async waitForEvent(method, timeoutMs = 10000) {
    const existingIndex = this.events.findIndex(event => event.method === method);
    if (existingIndex >= 0) {
      return this.events.splice(existingIndex, 1)[0];
    }
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      await new Promise(resolve => setTimeout(resolve, 50));
      const index = this.events.findIndex(event => event.method === method);
      if (index >= 0) {
        return this.events.splice(index, 1)[0];
      }
    }
    throw new Error(`Timed out waiting for CDP event ${method}.`);
  }

  async evaluate(expression) {
    const result = await this.send('Runtime.evaluate', {expression, returnByValue: true, awaitPromise: true});
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.text ?? 'Runtime evaluation failed.');
    }
    return result.result.value;
  }

  close() {
    this.webSocket.close();
  }
}

async function openPage(browserURL, targetURL) {
  const origin = browserURL.replace(/^ws:\/\//, 'http://').replace(/\/devtools\/browser\/.+$/, '');
  const response = await fetch(`${origin}/json/new?${encodeURIComponent(targetURL)}`, {method: 'PUT'});
  if (!response.ok) {
    throw new Error(`Failed to open Chrome target: ${response.status} ${response.statusText}`);
  }
  const target = await response.json();
  return new CdpSession(target.webSocketDebuggerUrl);
}

async function setViewport(session, viewport) {
  await session.send('Emulation.setDeviceMetricsOverride', {
    width: viewport.width,
    height: viewport.height,
    deviceScaleFactor: viewport.deviceScaleFactor ?? 1,
    mobile: viewport.mobile ?? false,
  });
}

async function navigate(session, url) {
  await session.send('Page.enable');
  await session.send('Runtime.enable');
  await session.send('Page.navigate', {url});
  await session.waitForEvent('Page.loadEventFired');
}

async function waitForText(session, text, timeoutMs = 10000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const hasText = await session.evaluate(`document.body && document.body.innerText.includes(${JSON.stringify(text)})`);
    if (hasText) {
      return;
    }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw new Error(`Timed out waiting for text: ${text}`);
}

async function captureScreenshot(session, filePath) {
  const screenshot = await session.send('Page.captureScreenshot', {format: 'png', captureBeyondViewport: false});
  fs.writeFileSync(filePath, Buffer.from(screenshot.data, 'base64'));
}

async function inspectLanding(session) {
  return session.evaluate(`(() => {
    const visible = element => {
      const style = window.getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return style.visibility !== 'hidden' && style.display !== 'none' && rect.width > 0 && rect.height > 0;
    };
    const focusable = [...document.querySelectorAll('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])')]
      .filter(visible)
      .map(element => ({
        tag: element.tagName.toLowerCase(),
        text: (element.innerText || element.getAttribute('aria-label') || element.href || '').trim(),
        href: element.href || null,
      }));
    return {
      title: document.title,
      h1: document.querySelector('h1')?.innerText ?? '',
      landmarks: {
        header: Boolean(document.querySelector('header')),
        nav: Boolean(document.querySelector('nav[aria-label="Primary"]')),
        main: Boolean(document.querySelector('main#landing-main')),
        footer: Boolean(document.querySelector('footer')),
      },
      bodyText: document.body.innerText,
      links: [...document.querySelectorAll('a[href]')].map(anchor => anchor.href),
      focusable,
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  })()`);
}

async function inspectCompare(session) {
  return session.evaluate(`(() => {
    const previews = [...document.querySelectorAll('.example-preview, .example-preview-placeholder')];
    return {
      h1: document.querySelector('h1')?.innerText ?? '',
      headerSelectCount: document.querySelectorAll('.viewer-header select').length,
      controlsCount: document.querySelectorAll('.controls').length,
      hasSidebarListbox: Boolean(document.querySelector('.example-options[role="listbox"]')),
      hasSelectedOption: Boolean(document.querySelector('.example-option[aria-selected="true"]')),
      previewCount: previews.length,
      hasSwiftPane: Boolean(document.querySelector('.swift-surface')),
      hasFatal: document.body.innerText.includes('Manifest validation failed'),
    };
  })()`);
}

async function runBrowserChecks(basePath) {
  const {server, origin} = await startStaticServer(basePath);
  const chrome = launchChrome();
  const browserURL = await chrome.wsPromise;
  const landingURL = `${origin}${basePath}`;
  const compareURL = `${origin}${basePath}compare`;
  const viewports = [
    {name: 'desktop', width: 1366, height: 900},
    {name: 'mobile', width: 390, height: 844, mobile: true},
  ];
  const evidence = {basePath, landingURL, compareURL, viewports: [], compare: null};

  try {
    const session = await openPage(browserURL, landingURL);
    try {
      for (const viewport of viewports) {
        await setViewport(session, viewport);
        await navigate(session, landingURL);
        await waitForText(session, 'Astryft brings the astryx design vocabulary to SwiftUI.');
        const inspection = await inspectLanding(session);
        const screenshotPath = path.join(responsiveDir, `${viewport.name}.png`);
        await captureScreenshot(session, screenshotPath);
        const requiredLinks = [
          `${origin}${basePath}docs#readme`,
          `${origin}${basePath}docs#getting-started`,
          `${origin}${basePath}compare`,
          'https://github.com/suho-han/astryx-swift',
        ];
        const hasLinks = requiredLinks.every(link => inspection.links.includes(link));
        const hasLandmarks = Object.values(inspection.landmarks).every(Boolean);
        const hasSnippet = inspection.bodyText.includes('.package(url: "https://github.com/suho-han/astryx-swift.git", branch: "main")') && inspection.bodyText.includes('Astryft.Button(label: "Continue", action: {})');
        const hasExpectedTabOrder = inspection.focusable.slice(0, 6).map(item => item.text).join(' | ').includes('Skip to main content')
          && inspection.focusable.some(item => item.text === 'Open comparison viewer')
          && inspection.focusable.some(item => item.text === 'Read the setup guide');

        record(`${viewport.name} landing landmarks`, hasLandmarks, JSON.stringify(inspection.landmarks));
        record(`${viewport.name} landing links`, hasLinks, `links=${inspection.links.join(', ')}`);
        record(`${viewport.name} install and Button snippets`, hasSnippet, 'body text must include install and Button snippets');
        record(`${viewport.name} no horizontal overflow`, inspection.overflowX <= 1, `overflowX=${inspection.overflowX}`);
        record(`${viewport.name} CDP tab-order sequence`, hasExpectedTabOrder, inspection.focusable.map(item => item.text).join(' > '));
        evidence.viewports.push({viewport, screenshot: path.relative(repoRoot, screenshotPath), inspection});
      }

      await setViewport(session, {width: 1366, height: 900});
      await navigate(session, compareURL);
      await waitForText(session, 'Compare React and Swift output.');
      const compare = await inspectCompare(session);
      record('compare route loads lazily', compare.h1 === 'Compare React and Swift output.' && compare.headerSelectCount === 0 && compare.controlsCount === 0 && compare.hasSidebarListbox && compare.hasSelectedOption && compare.previewCount > 0 && compare.hasSwiftPane && !compare.hasFatal, JSON.stringify(compare));
      evidence.compare = compare;
    } finally {
      session.close();
    }
  } finally {
    chrome.browser.kill();
    await new Promise(resolve => {
      const timeout = setTimeout(resolve, 1000);
      chrome.browser.once('exit', () => {
        clearTimeout(timeout);
        resolve();
      });
    });
    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        fs.rmSync(chrome.userDataDir, {recursive: true, force: true});
        break;
      } catch (error) {
        if (attempt === 4) {
          throw error;
        }
        await new Promise(resolve => setTimeout(resolve, 200));
      }
    }
    await new Promise(resolve => server.close(resolve));
  }

  return evidence;
}

fs.mkdirSync(path.dirname(a11yReportPath), {recursive: true});
fs.mkdirSync(responsiveDir, {recursive: true});
assertSourceContracts();
const basePath = builtBasePath();
if (fs.existsSync(path.join(distDir, 'index.html'))) {
  assertBuiltContracts(basePath);
}

let browserEvidence = null;
try {
  browserEvidence = await runBrowserChecks(basePath);
} catch (error) {
  record('CDP browser validation', false, error.message);
}

const report = {
  generatedAt: new Date().toISOString(),
  status: errors.length === 0 ? 'passed' : 'failed',
  checks,
  browserEvidence,
};
fs.writeFileSync(a11yReportPath, `${JSON.stringify(report, null, 2)}\n`);

if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Landing validation passed with ${checks.length} checks.`);
console.log(path.relative(repoRoot, a11yReportPath));
