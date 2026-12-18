// Minimal CDP driver + static server for real-browser tests. No npm deps.
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8'
};

export function startServer(root = ROOT) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const u = new URL(req.url, 'http://x');
      let p = decodeURIComponent(u.pathname);
      if (p.endsWith('/')) p += 'index.html';
      const file = path.join(root, p);
      if (!file.startsWith(root)) { res.writeHead(403); res.end(); return; }
      fs.readFile(file, (err, buf) => {
        if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('not found'); return; }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
        res.end(buf);
      });
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, url: 'http://127.0.0.1:' + server.address().port }));
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function launch() {
  const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sahmati-chrome-'));
  const port = 9400 + Math.floor(Math.random() * 400);
  const proc = spawn('google-chrome', [
    '--headless=new', `--remote-debugging-port=${port}`, '--no-sandbox', '--disable-gpu',
    '--disable-dev-shm-usage', `--user-data-dir=${userDir}`, '--no-first-run',
    '--no-default-browser-check', '--window-size=1280,900',
    '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows',
    '--disable-renderer-backgrounding', '--disable-background-networking', '--disable-sync', '--no-pings', '--mute-audio', '--hide-scrollbars',
    '--disable-features=CalculateNativeWinOcclusion,BackForwardCache,Translate,OptimizationHints,MediaRouter,InterestFeedContentSuggestions',
    'about:blank'
  ], { stdio: ['ignore', 'ignore', fs.openSync('/tmp/sahmati-chrome-stderr.log', 'a')] });

  let version = null;
  for (let i = 0; i < 150; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (r.ok) { version = await r.json(); break; }
    } catch (e) {}
    await sleep(200);
  }
  if (!version) { proc.kill('SIGKILL'); throw new Error('chrome did not start on port ' + port); }

  const ws = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });

  let nextId = 1;
  const pending = new Map();
  const handlers = new Map();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
    } else if (msg.method) {
      const list = handlers.get(msg.method) || [];
      list.forEach((fn) => { try { fn(msg.params, msg.sessionId); } catch (e) {} });
    }
  };

  function send(method, params = {}, sessionId) {
    const id = nextId++;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { pending.delete(id); reject(new Error('cdp timeout: ' + method)); }, 15000);
      pending.set(id, {
        resolve: (v) => { clearTimeout(timer); resolve(v); },
        reject: (e) => { clearTimeout(timer); reject(e); }
      });
      ws.send(JSON.stringify(payload));
    });
  }
  function on(method, fn) {
    if (!handlers.has(method)) handlers.set(method, []);
    handlers.get(method).push(fn);
  }

  async function newPage(url) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Page.enable', {}, sessionId);
    await send('Runtime.enable', {}, sessionId);
    await send('Network.enable', {}, sessionId);
    await send('Log.enable', {}, sessionId);

    const page = {
      sessionId, targetId,
      errors: [],
      requests: [],
      async goto(u) {
        const loaded = new Promise((resolve) => {
          const h = () => resolve();
          on('Page.loadEventFired', function f(p, sid) { if (sid === sessionId) { h(); } });
        });
        await send('Page.navigate', { url: u }, sessionId);
        await Promise.race([loaded, sleep(6000)]);
        await sleep(350);
      },
      async eval(expression) {
        const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sessionId);
        if (r.exceptionDetails) throw new Error('eval failed: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
        return r.result.value;
      },
      async screenshot(file) {
        const r = await send('Page.captureScreenshot', { format: 'png' }, sessionId);
        fs.writeFileSync(file, Buffer.from(r.data, 'base64'));
      },
      async click(selector) {
        await page.eval(`document.querySelector(${JSON.stringify(selector)}).click()`);
      },
      close() { return Promise.race([send('Target.closeTarget', { targetId }).catch(() => {}), sleep(2500)]); }
    };

    on('Runtime.exceptionThrown', (p, sid) => { if (sid === sessionId) page.errors.push('exception: ' + (p.exceptionDetails.exception?.description || p.exceptionDetails.text)); });
    on('Runtime.consoleAPICalled', (p, sid) => { if (sid === sessionId && p.type === 'error') page.errors.push('console.error: ' + p.args.map(a => a.value || a.description || '').join(' ')); });
    on('Log.entryAdded', (p, sid) => { if (sid === sessionId && p.entry.level === 'error') page.errors.push('log: ' + p.entry.text); });
    on('Network.requestWillBeSent', (p, sid) => { if (sid === sessionId) page.requests.push(p.request.url); });

    if (url) await page.goto(url);
    return page;
  }

  return {
    newPage, send, on, sleep,
    async close() {
      try { ws.close(); } catch (e) {}
      try { proc.kill('SIGKILL'); } catch (e) {}
      await sleep(150);
      try { fs.rmSync(userDir, { recursive: true, force: true }); } catch (e) {}
    }
  };
}
