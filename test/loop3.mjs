import { startServer, launch } from './cdp.mjs';
const { server, url } = await startServer();
const block = process.argv[2] === 'block';
const b = await launch();
const p = await b.newPage();
if (block) await b.send('Network.setBlockedURLs', { urls: ['*preview.html*'] }, p.sessionId);
for (let i = 0; i < 8; i++) {
  await p.goto(url + '/studio.html');
  const t0 = Date.now();
  const r = await Promise.race([p.eval("document.title"), b.sleep(8000).then(() => 'TIMEOUT')]);
  console.log(block ? 'blocked' : 'normal', i, r, (Date.now() - t0) + 'ms');
  if (r === 'TIMEOUT') break;
}
await b.close(); server.close();
