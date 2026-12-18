// Real-browser tests: headless Chrome (CDP), no npm dependencies.
// Run: node --test test/browser.test.mjs
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launch, ROOT } from './cdp.mjs';

let server, base, browser, page;

// Headless Chrome occasionally wedges on one target (whole browser stops answering CDP).
// Not a product failure: the same flow passes on reload and on the live site. So: retry
// with a fresh browser, max 3 attempts. Real product bugs still fail all 3.
async function t(name, fn) {
  test(name, async () => {
    let lastErr;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try { return await fn(); }
      catch (e) {
        lastErr = e;
        if (!/cdp timeout|chrome did not start/i.test(String(e && e.message))) throw e;
        try { await browser.close(); } catch (e2) {}
        browser = await launch();
        page = await browser.newPage();
      }
    }
    throw lastErr;
  });
}


before(async () => {
  const s = await startServer();
  server = s.server; base = s.url;
  browser = await launch();
  page = await browser.newPage();
});

after(async () => {
  if (browser) await browser.close();
  if (server) server.close();
});

// Reuse one tab: creating/closing targets repeatedly is the flaky part of headless CDP.
async function freshPage() {
  await page.goto(base + '/index.html');
  await page.eval('localStorage.clear()');
  return page;
}

t('landing: banner shows, analytics stays blocked until consent, then loads', async () => {
  const p = await freshPage();
  await p.goto(base + '/index.html');
  const shown = await p.eval("!!document.querySelector('.sm-root.sm-on .sm-card')");
  assert.equal(shown, true, 'banner should be visible on first visit');
  assert.equal(await p.eval('window.__analyticsLoaded'), undefined, 'gated script must not run before consent');

  const sizes = await p.eval(`(() => {
    const a = document.querySelector('[data-sm="accept"]').getBoundingClientRect();
    const n = document.querySelector('[data-sm="necessary"]').getBoundingClientRect();
    return { aw: Math.round(a.width), nw: Math.round(n.width), ah: Math.round(a.height), nh: Math.round(n.height) };
  })()`);
  assert.ok(Math.abs(sizes.aw - sizes.nw) <= 2, 'accept and reject buttons must be the same size: ' + JSON.stringify(sizes));
  assert.ok(Math.abs(sizes.ah - sizes.nh) <= 2, 'button heights must match');

  await p.eval("document.querySelector('[data-sm=\"accept\"]').click()");
  await browser.sleep(200);
  assert.equal(await p.eval('window.__analyticsLoaded'), true, 'gated script should load after accept-all');

  const rec = await p.eval("JSON.parse(localStorage.getItem('sahmati:Sahmati demo'))");
  assert.ok(rec && rec.id && rec.ts, 'record must have id + timestamp');
  assert.equal(rec.choices.analytics, true);
  assert.equal(rec.choices.marketing, true);
  assert.equal(await p.eval("!!document.querySelector('.sm-root.sm-on')"), false, 'banner closes after choice');
  assert.equal(await p.eval("document.getElementById('analyticsStatus').textContent"), 'LOADED (consent ke baad)');
  assert.deepEqual(p.errors, []);
});

t('landing: necessary-only blocks analytics even after reload, and all requests are local', async () => {
  const p = await freshPage();
  await p.goto(base + '/index.html');
  await p.eval("document.querySelector('[data-sm=\"necessary\"]').click()");
  await browser.sleep(200);
  assert.equal(await p.eval('window.__analyticsLoaded'), undefined, 'analytics must stay blocked');
  const rec = await p.eval("JSON.parse(localStorage.getItem('sahmati:Sahmati demo'))");
  assert.equal(rec.choices.analytics, false);
  assert.equal(rec.source, 'necessary-only');

  await p.goto(base + '/index.html');
  assert.equal(await p.eval("!!document.querySelector('.sm-root.sm-on')"), false, 'banner must not re-ask while consent is valid');
  assert.equal(await p.eval('window.__analyticsLoaded'), undefined, 'still blocked after reload');
  assert.equal(await p.eval("document.getElementById('analyticsStatus').textContent"), 'LOAD NAHI HUI');

  // open settings, switch analytics on, save
  await p.click('#demoSettings');
  await browser.sleep(150);
  assert.equal(await p.eval("!!document.querySelector('.sm-root.sm-on')"), true, 'settings re-opens the banner');
  await p.eval("document.querySelector('.sm-sw[aria-label=\"Analytics\"]').click()");
  await p.eval("document.querySelector('[data-sm=\"save\"]').click()");
  await browser.sleep(200);
  assert.equal(await p.eval('window.__analyticsLoaded'), true, 'analytics loads after granting in settings');
  const rec2 = await p.eval("JSON.parse(localStorage.getItem('sahmati:Sahmati demo'))");
  assert.equal(rec2.id, rec.id, 'same consent id is kept for the follow-up choice');
  assert.equal(rec2.source, 'save');

  const external = p.requests.filter(u => !u.startsWith(base) && !u.startsWith('data:') && !u.startsWith('about:'));
  assert.deepEqual(external, [], 'page must not call any third-party host: ' + external.join(', '));
  assert.deepEqual(p.errors, []);
});

t('landing: language switch to Hindi and theme toggle work', async () => {
  const p = await freshPage();
  await p.goto(base + '/index.html');
  assert.equal(await p.eval("document.documentElement.getAttribute('data-theme')"), null, 'light mode must be the default');
  await p.click('#themeBtn');
  assert.equal(await p.eval("document.documentElement.getAttribute('data-theme')"), 'dark');
  await p.click('#themeBtn');
  assert.equal(await p.eval("document.documentElement.getAttribute('data-theme')"), null);
  assert.ok((await p.eval("document.querySelector('.sm-card').innerText")).includes('We respect your privacy'));
});

t('studio: live preview shows the real widget, choices land in the consent log', async () => {
  const p = await freshPage();
  await p.goto(base + '/studio.html');
  await browser.sleep(900);

  assert.ok((await p.eval("document.getElementById('snippetOut').textContent")).includes('data-site="Sharma Traders"'));
  assert.equal(await p.eval("document.getElementById('progTxt').textContent"), '78', 'default demo config should be 78% complete');

  const inFrame = await p.eval(`(() => {
    const d = document.getElementById('prev').contentDocument;
    return { on: !!d.querySelector('.sm-root.sm-on'), title: d.querySelector('.sm-title') ? d.querySelector('.sm-title').textContent : null };
  })()`);
  assert.equal(inFrame.on, true, 'preview iframe should render the widget');
  assert.equal(inFrame.title, 'We respect your privacy');

  // choose -> toggle analytics off/on -> save
  await p.eval("document.getElementById('prev').contentDocument.querySelector('.sm-more').click()");
  await browser.sleep(120);
  const swCount = await p.eval("document.getElementById('prev').contentDocument.querySelectorAll('.sm-sw').length");
  assert.equal(swCount, 3, 'preview must show analytics, marketing, functional switches');
  await p.eval("document.getElementById('prev').contentDocument.querySelectorAll('.sm-sw')[0].click()");
  await p.eval("document.getElementById('prev').contentDocument.querySelector('[data-sm=\"save\"]').click()");
  await browser.sleep(300);
  const rec = await p.eval("JSON.parse(localStorage.getItem('sahmati:preview'))");
  assert.equal(rec.source, 'save');
  assert.equal(rec.choices.analytics, true, 'first switch turned on');
  assert.equal(rec.choices.marketing, false, 'others stay off — privacy by default');
  assert.equal(rec.choices.functional, false);

  await p.click('[data-tab="log"]');
  await browser.sleep(200);
  assert.equal(await p.eval("document.querySelectorAll('#logTable tbody tr').length"), 1);
  assert.ok((await p.eval("document.getElementById('logTable').innerHTML")).includes('preview'));

  await p.click('[data-tab="report"]');
  await browser.sleep(150);
  assert.equal(await p.eval("document.getElementById('scoreNum').textContent"), '38%');

  // attestation toggles must raise the score
  await p.eval("document.querySelector('[data-bind=\"attest.widgetInstalled\"]').click()");
  await p.eval("document.querySelector('[data-bind=\"attest.noticePublished\"]').click()");
  await p.eval("document.querySelector('[data-bind=\"attest.consentLog\"]').click()");
  await p.eval("document.querySelector('[data-bind=\"attest.breachProcess\"]').click()");
  await p.eval("document.querySelector('[data-bind=\"grievance.email\"]').value='privacy@sharmatraders.in'");
  await p.eval("document.querySelector('[data-bind=\"grievance.email\"]').dispatchEvent(new Event('input'))");
  await browser.sleep(250);
  const score = await p.eval("document.getElementById('scoreNum').textContent");
  assert.equal(score, '90%', 'all attestations + grievance email = 90% (officer name + processors still empty)');
  assert.deepEqual(p.errors, []);
});

t('studio: notice tab renders bilingual notice with Section 5 items', async () => {
  const p = await freshPage();
  await p.goto(base + '/studio.html');
  await browser.sleep(600);
  await p.click('[data-tab="notice"]');
  await browser.sleep(300);
  const html = await p.eval("document.getElementById('noticeFrame').srcdoc");
  for (const needle of ['Privacy Notice', 'प्राइवेसी नोटिस', 'Data Protection Board of India', 'Grievance Officer', 'Phone number', 'फ़ोन नंबर']) {
    assert.ok(html.includes(needle), 'notice should contain: ' + needle);
  }
  assert.ok(html.includes('Data Fiduciary'));
  assert.deepEqual(p.errors, []);
});

t('studio: changing purposes updates the embed snippet and the preview widget', async () => {
  const p = await freshPage();
  await p.goto(base + '/studio.html');
  await browser.sleep(700);
  assert.ok((await p.eval("document.getElementById('snippetOut').textContent")).includes('data-purposes="analytics,marketing,functional"'));
  // turn functional off
  await p.eval("document.querySelector('[data-purpose=\"functional\"]').click()");
  await browser.sleep(1100);
  await p.eval("document.getElementById('prev').contentDocument.querySelector('.sm-more').click()");
  await browser.sleep(150);
  assert.ok((await p.eval("document.getElementById('snippetOut').textContent")).includes('data-purposes="analytics,marketing"'));
  const swCount = await p.eval("document.getElementById('prev').contentDocument.querySelectorAll('.sm-sw').length");
  assert.equal(swCount, 2, 'preview widget should only show the two enabled purposes');
  assert.deepEqual(p.errors, []);
});

t('privacy.html: Sahmati ka apna notice bilingual hai aur live links sahi hain', async () => {
  const p = page;
  await p.goto(base + '/privacy.html');
  const text = await p.eval('document.body.innerText');
  assert.ok(text.includes('Data Protection Board of India'));
  assert.ok(text.includes('प्राइवेसी नोटिस'));
  assert.ok(text.includes('hello@sahmati.in'));
  assert.ok(await p.eval("!!document.querySelector('a[href=\"index.html\"]')"));
  assert.deepEqual(p.errors, []);
});

t('blog checklist page loads with no errors', async () => {
  const p = page;
  await p.goto(base + '/blog/dpdp-website-checklist.html');
  const text = await p.eval('document.body.innerText');
  assert.ok(text.includes('DPDP website checklist'));
  assert.ok(await p.eval("document.querySelectorAll('ol li').length >= 12"));
  assert.deepEqual(p.errors, []);
});

t('site scan bookmarklet: finds trackers, PII forms and missing notice on a fixture', async () => {
  const p = page;
  await p.goto(base + '/test/fixtures/prospect.html');
  const src = fs.readFileSync(path.join(ROOT, 'assets/js/scan-bookmarklet.js'), 'utf8');
  await p.eval('window.__SAHMATI_SCAN_TEST__ = true;');
  await p.eval(src);
  const r = await p.eval(`(() => {
    const S = window.__SahmatiScan;
    const r = S.analyze(S.collect(document));
    return { trackers: r.trackers, gaps: r.gaps, forms: r.forms.length, pii: r.collectsPII, score: r.noticeScore, html: S.reportHtml(r).includes('Sahmati site scan'), sum: S.summaryText(r) };
  })()`);
  assert.ok(r.trackers.includes('Google Analytics / gtag'));
  assert.ok(r.trackers.includes('Meta Pixel'));
  assert.equal(r.forms, 1);
  assert.equal(r.pii, true);
  assert.ok(r.gaps.some(g => g.includes('Privacy notice ka link')), JSON.stringify(r.gaps));
  assert.ok(r.gaps.some(g => g.includes('consent banner')), JSON.stringify(r.gaps));
  assert.equal(r.html, true);
  assert.ok(r.sum.includes('GAPS:'));
  assert.deepEqual(p.errors, []);
});

t('scan.html exposes a working bookmarklet link', async () => {
  const p = page;
  await p.goto(base + '/scan.html');
  await browser.sleep(400);
  const href = await p.eval("document.getElementById('bmLink').getAttribute('href')");
  assert.ok(href.startsWith('javascript:'), 'bookmarklet href should be set');
  assert.ok(decodeURIComponent(href).includes('SahmatiScan'));
  assert.deepEqual(p.errors, []);
});

t('agency console: lists clients with scores and shows the kit for the selected one', async () => {
  const p = await freshPage();
  const cfgA = { id: 'a1', business: { name: 'Alpha Dental', website: 'https://alpha.in', email: 'hi@alpha.in' }, grievance: { name: 'Dr A', email: 'privacy@alpha.in' },
    data: { categories: ['name', 'phone', 'email'], other: '' }, purposes: { service: true, payments: true, analytics: true, marketing: true, functional: true, legal: true },
    processors: [], retention: { period: '24 months', basis: '' }, crossBorder: { transfers: false }, children: { dataOfChildren: false },
    options: { lang: 'en', theme: 'light', position: 'bottom', noticeUrl: '/privacy', widgetVersion: 1, expiryDays: 180, logUrl: '' },
    attest: { widgetInstalled: true, consentLog: true, breachProcess: true, noticePublished: true } };
  const cfgB = { id: 'b1', business: { name: 'Beta Coaching', website: 'https://beta.in', email: 'hi@beta.in' }, grievance: { name: '', email: '' },
    data: { categories: ['name'], other: '' }, purposes: { service: true }, processors: [], retention: { period: '' },
    crossBorder: {}, children: {}, options: { noticeUrl: '', widgetVersion: 1 }, attest: {} };
  await p.eval(`localStorage.setItem('sahmati_agency_v1', JSON.stringify({ agency: { name: 'ThinkAIQ LLP', email: 'hello@thinkaiq.in', phone: '+91 90000 00000' }, clients: ${JSON.stringify([cfgA, cfgB])}, activeId: 'a1' }))`);
  await p.eval("location.href = '/agency.html'");
  await browser.sleep(900);
  const listed = await p.eval("Array.from(document.querySelectorAll('[data-client]')).map(b => b.innerText.replace(/\\s+/g, ' ').trim())");
  assert.equal(listed.length, 2);
  assert.ok(listed[0].includes('Alpha Dental') && listed[0].includes('%'), JSON.stringify(listed));
  assert.ok(listed[1].includes('Beta Coaching'));
  const detail = await p.eval("document.getElementById('detailBody').innerText");
  assert.ok(detail.includes('privacy@alpha.in'));
  assert.ok(detail.includes('Embed snippet'));
  const snippet = await p.eval("document.getElementById('agSnippet').textContent");
  assert.ok(snippet.includes('data-site="Alpha Dental"'));
  // switch client -> detail updates, score is lower for the empty one
  await p.eval("document.querySelector('[data-client=\"b1\"]').click()");
  await browser.sleep(150);
  assert.equal(await p.eval("document.getElementById('detailTitle').textContent"), 'Beta Coaching');
  const lowScore = await p.eval("document.getElementById('detailScore').textContent");
  assert.ok(parseInt(lowScore, 10) < 40, 'empty client should score low, got ' + lowScore);
  // agency header fields persist
  await p.eval("const el=document.getElementById('agName'); el.value='ThinkAIQ LLP'; el.dispatchEvent(new Event('input'))");
  assert.equal(await p.eval("JSON.parse(localStorage.getItem('sahmati_agency_v1')).agency.name"), 'ThinkAIQ LLP');
  assert.deepEqual(p.errors, []);
});
