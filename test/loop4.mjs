import { startServer, launch } from './cdp.mjs';
const { server, url } = await startServer();
const b = await launch();
const p = await b.newPage();
let hangs = 0;
for (let i = 0; i < 30; i++) {
  await p.goto(url + '/studio.html');
  const r = await Promise.race([p.eval("document.getElementById('progTxt').textContent"), b.sleep(5000).then(() => 'TIMEOUT')]);
  if (r === 'TIMEOUT') { hangs++; console.log('HANG at', i); break; }
}
console.log('done hangs=', hangs);
await b.close(); server.close();
