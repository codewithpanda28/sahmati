// Generates privacy.html for Sahmati itself from the same generator the Studio uses.
// Run: node tools/build-self-notice.js
const fs = require('node:fs');
const path = require('node:path');
const core = require('../assets/js/core.js');

const cfg = core.defaultConfig();
cfg.business = { name: 'Sahmati', website: 'https://sahmati.in', entityType: 'Proprietorship', email: 'hello@sahmati.in' };
cfg.grievance = { name: 'Sahmati Grievance Officer', email: 'hello@sahmati.in', dpoName: '', dpoEmail: '' };
cfg.data = { categories: ['name', 'email', 'support'], other: '' };
cfg.purposes = { service: true, payments: false, analytics: false, marketing: false, functional: false, legal: true };
cfg.processors = [{ name: 'GitHub Pages', purpose: 'hosting of this static site', country: 'USA' }];
cfg.retention = {
  period: 'Emails we receive are kept for 24 months after our last reply',
  basis: 'The Studio runs entirely in your browser: it has no server and sends us nothing.'
};
cfg.crossBorder = { transfers: true, countries: 'USA', safeguards: 'We do not send any Studio data to anyone; this static site is hosted on GitHub Pages.' };
cfg.children = { dataOfChildren: false, tracking: false, ageCheck: false };
cfg.options = { lang: 'en', theme: 'light', position: 'bottom', noticeUrl: '../privacy.html', widgetVersion: 1, expiryDays: 180, logUrl: '' };

let html = core.buildNoticeHtml(cfg);
const back = '<div style="max-width:760px;margin:0 auto;padding:18px 22px 0"><a href="index.html" style="font-weight:700;text-decoration:none;color:#0F766E">← Sahmati</a> <a href="studio.html" style="margin-left:14px;color:#64748B;font-size:14px">Studio</a></div>';
html = html.replace('<body>', '<body>\n' + back);
html = html.replace('<title>Privacy Notice — Sahmati</title>', '<title>Privacy Notice — Sahmati</title>\n<meta name="description" content="Sahmati ka apna privacy notice — DPDP Act 2023 ke hisaab se, bilingual.">\n<link rel="icon" href="data:image/svg+xml,<svg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 100 100%27><rect width=%27100%27 height=%27100%27 rx=%2722%27 fill=%27%230F766E%27/><text y=%2772%27 x=%2750%27 text-anchor=%27middle%27 font-size=%2762%27 font-family=%27Arial%27 font-weight=%27bold%27 fill=%27white%27>S</text></svg>">');
const out = path.join(__dirname, '..', 'privacy.html');
fs.writeFileSync(out, html);
console.log('wrote', out, (html.length / 1024).toFixed(1) + ' KB');
