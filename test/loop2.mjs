import { startServer, launch } from './cdp.mjs';
const { server, url } = await startServer();
const mode = process.argv[2] || 'privacy';
const b = await launch();
const p = await b.newPage();
if (mode === 'nojs') await b.send('Emulation.setScriptExecutionDisabled', { value: true }, p.sessionId);
const target = mode === 'studio' || mode === 'nojs' ? '/studio.html' : '/privacy.html';
for (let i = 0; i < 8; i++) {
  await p.goto(url + target);
  const t0 = Date.now();
  const r = await Promise.race([p.eval("document.title"), b.sleep(8000).then(() => 'TIMEOUT')]);
  console.log(mode, i, r, (Date.now() - t0) + 'ms');
  if (r === 'TIMEOUT') break;
}
await b.close(); server.close();
