import { startServer, launch } from './cdp.mjs';
const { server, url } = await startServer();
const b = await launch();
const p = await b.newPage();
for (let i = 0; i < 8; i++) {
  await p.goto(url + '/index.html'); await p.eval('localStorage.clear()');
  const t0 = Date.now();
  await p.goto(url + '/studio.html');
  const r = await Promise.race([p.eval("document.getElementById('progTxt').textContent + '|' + (document.getElementById('prev').contentDocument ? 'doc' : 'nodoc')"), b.sleep(9000).then(() => 'TIMEOUT')]);
  console.log(i, r, (Date.now() - t0) + 'ms');
  if (r === 'TIMEOUT') break;
}
await b.close(); server.close();
