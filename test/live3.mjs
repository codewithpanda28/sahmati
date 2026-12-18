import { launch } from './cdp.mjs';
const b = await launch();
const p = await b.newPage();
await b.on('Network.responseReceived', (e) => { if (e.response.status >= 400) console.log('HTTP', e.response.status, e.response.url); });
await p.goto('https://codewithpanda28.github.io/sahmati/studio.html');
await b.sleep(2500);
console.log('iframe src', await p.eval("document.getElementById('prev').src"));
console.log('session cfg', await p.eval("sessionStorage.getItem('sahmati_preview_cfg')"));
await b.close();
