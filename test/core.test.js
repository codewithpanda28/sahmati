'use strict';
const test = require('node:test');
const assert = require('node:assert');
const core = require('../assets/js/core.js');

function goodConfig() {
  const c = core.defaultConfig();
  c.grievance.name = 'Ritu Sharma';
  c.grievance.email = 'privacy@sharmatraders.in';
  return c;
}

test('default config is invalid until grievance email is added', () => {
  const errs = core.validateConfig(core.defaultConfig());
  assert.ok(errs.some(e => e.field === 'grievance.email'));
  assert.equal(core.validateConfig(goodConfig()).length, 0);
});

test('validation catches bad website and empty data list', () => {
  const c = goodConfig();
  c.business.website = 'sharmatraders.in';
  c.data.categories = [];
  const errs = core.validateConfig(c).map(e => e.field);
  assert.ok(errs.includes('business.website'));
  assert.ok(errs.includes('data.categories'));
});

test('snippet includes only enabled widget purposes and escapes values', () => {
  const c = goodConfig();
  c.business.name = 'Sharma "Traders" <b>';
  c.purposes.functional = false;
  c.options.logUrl = 'https://api.example.in/log';
  c.options.theme = 'dark';
  const s = core.buildSnippet(c);
  assert.ok(s.includes('data-site="Sharma &quot;Traders&quot; &lt;b&gt;"'));
  assert.ok(s.includes('data-purposes="analytics,marketing"'));
  assert.ok(s.includes('data-log-url="https://api.example.in/log"'));
  assert.ok(s.includes('type="text/sahmati"'));
  assert.ok(s.includes('data-theme="dark"'));
});

test('snippet has no gated script example when no optional purpose is on', () => {
  const c = goodConfig();
  c.purposes.analytics = false;
  c.purposes.marketing = false;
  c.purposes.functional = false;
  const s = core.buildSnippet(c);
  assert.ok(s.includes('data-purposes=""'));
  assert.ok(!s.includes('type="text/sahmati"'));
});

test('notice contains the four DPDP Section 5 items in English and Hindi', () => {
  const c = goodConfig();
  const html = core.buildNoticeHtml(c);
  // itemised data
  assert.ok(html.includes('<strong>Phone number</strong>'));
  // purposes
  assert.ok(html.includes('<strong>Analytics (non-essential)</strong>'));
  // rights
  assert.ok(html.includes('access') && html.includes('correct') && html.includes('erase'));
  // complaint to Board
  assert.ok(html.includes('Data Protection Board of India'));
  // bilingual
  assert.ok(html.includes('प्राइवेसी नोटिस'));
  assert.ok(html.includes('शिकायत अधिकारी'));
  // grievance officer
  assert.ok(html.includes('privacy@sharmatraders.in'));
});

test('notice escapes HTML injected through config fields', () => {
  const c = goodConfig();
  c.business.name = '<script>alert(1)</script>';
  c.retention.period = '<img src=x onerror=alert(1)>';
  const html = core.buildNoticeHtml(c);
  assert.ok(!html.includes('<script>alert(1)</script>'));
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(!html.includes('<img src=x'));
});

test('notice lists processors and cross-border only when present', () => {
  const c = goodConfig();
  assert.ok(!core.buildNoticeHtml(c).includes('Transfers outside India'));
  c.processors = [{ name: 'Razorpay', purpose: 'payments', country: 'India' }];
  c.crossBorder = { transfers: true, countries: 'Singapore', safeguards: '' };
  const html = core.buildNoticeHtml(c);
  assert.ok(html.includes('Razorpay'));
  assert.ok(html.includes('Transfers outside India'));
  assert.ok(html.includes('Singapore'));
});

test('readiness score rises with fixes and reaches 100', () => {
  const base = core.buildReadiness(core.defaultConfig()).score;
  const c = goodConfig();
  c.attest = { widgetInstalled: true, consentLog: true, breachProcess: true, noticePublished: true };
  c.processors = [{ name: 'Google Analytics', purpose: 'analytics', country: 'India' }];
  const r = core.buildReadiness(c);
  assert.ok(base < 40, 'empty config should score low, got ' + base);
  assert.equal(r.score, 100, JSON.stringify(r.checks.filter(x => x.status === 'fail')));
  assert.ok(r.checks.every(x => x.status !== 'fail'));
});

test('readiness marks children check as na when no children data', () => {
  const r = core.buildReadiness(goodConfig());
  const kids = r.checks.find(x => x.id === 'children');
  assert.equal(kids.status, 'na');
  assert.equal(kids.weight, 0);
});

test('readiness fails children check when children data is tracked', () => {
  const c = goodConfig();
  c.children = { dataOfChildren: true, tracking: true, ageCheck: false };
  const kids = core.buildReadiness(c).checks.find(x => x.id === 'children');
  assert.equal(kids.status, 'fail');
});

test('consent log CSV has stable columns and escapes quotes', () => {
  const csv = core.recordsToCsv([
    { id: 'a"b', ts: '2026-12-18T00:00:00.000Z', site: 'Sharma, Traders', v: 1, source: 'accept-all', choices: { analytics: true, marketing: false, functional: true } }
  ]);
  const lines = csv.split('\n');
  assert.equal(lines.length, 2);
  assert.equal(lines[0], core.CSV_COLS.join(','));
  assert.ok(lines[1].startsWith('"a""b","2026-12-18T00:00:00.000Z","Sharma, Traders","1","accept-all","true","true","false","true"'));
  assert.equal(core.recordsToCsv([]).split('\n').length, 1);
});

test('widget config only exposes the three gated purposes', () => {
  const w = core.buildWidgetConfig(goodConfig());
  assert.deepEqual(Object.keys(w.purposes).sort(), ['analytics', 'functional', 'marketing']);
  assert.equal(w.site, 'Sharma Traders');
  assert.equal(w.version, 1);
});
