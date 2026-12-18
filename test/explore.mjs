import { startServer, launch } from './cdp.mjs';

const { server, url } = await startServer();
const b = await launch();
const p = await b.newPage();
await p.goto(url + '/studio.html');
await b.sleep(1200);

console.log('errors:', p.errors);
console.log('progress:', await p.eval("document.getElementById('progTxt').textContent"));
console.log('snippet head:', (await p.eval("document.getElementById('snippetOut').textContent")).slice(0, 160));

const prev = await p.eval(`(() => {
  const f = document.getElementById('prev');
  const d = f.contentDocument;
  if (!d) return {err: 'no doc'};
  const card = d.querySelector('.sm-card');
  return { href: f.contentWindow.location.href, card: card ? card.innerText.slice(0, 200) : null, errs: d.querySelectorAll('.sm-card').length };
})()`);
console.log('preview:', prev);

const clicked = await p.eval(`(() => {
  const d = document.getElementById('prev').contentDocument;
  const btn = d.querySelector('[data-sm="necessary"]');
  if (!btn) return 'no button';
  btn.click();
  return 'clicked';
})()`);
console.log('click:', clicked);
await b.sleep(400);
console.log('records:', await p.eval("JSON.stringify(Object.keys(localStorage))"));
console.log('rec:', await p.eval("localStorage.getItem('sahmati:preview')"));

await p.click('[data-tab="log"]');
await b.sleep(200);
console.log('log table:', (await p.eval("document.getElementById('logTable').innerText")).slice(0, 300));

await p.click('[data-tab="report"]');
await b.sleep(200);
console.log('score:', await p.eval("document.getElementById('scoreNum').textContent"));

await p.click('[data-tab="notice"]');
await b.sleep(300);
console.log('notice iframe has text:', await p.eval("(document.getElementById('noticeFrame').srcdoc||'').includes('Data Protection Board of India')"));

await p.click('[data-tab="embed"]');
await p.screenshot('/home/Akash/Desktop/Apps-Ebook/sahmati/test/studio.png');
console.log('errors after:', p.errors);

await b.close(); server.close();
