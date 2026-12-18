/* Sahmati core — pure logic shared by the Studio and the tests.
 * Works in the browser (window.SahmatiCore) and in Node (module.exports). */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.SahmatiCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* ---------- catalogs (EN + HI) ---------- */
  var DATA_CATEGORIES = [
    { key: 'name', en: 'Name', hi: 'नाम', example: 'Full name' },
    { key: 'phone', en: 'Phone number', hi: 'फ़ोन नंबर', example: 'WhatsApp / mobile number' },
    { key: 'email', en: 'Email address', hi: 'ईमेल पता', example: 'you@example.com' },
    { key: 'address', en: 'Address / PIN code', hi: 'पता / पिन कोड', example: 'Billing or delivery address' },
    { key: 'payment', en: 'Payment details', hi: 'पेमेंट जानकारी', example: 'UPI ID, last 4 digits / bank details' },
    { key: 'device', en: 'Device & IP data', hi: 'डिवाइस और IP डेटा', example: 'IP address, browser, device type' },
    { key: 'location', en: 'Location', hi: 'लोकेशन', example: 'City / approximate location' },
    { key: 'usage', en: 'Usage & cookie data', hi: 'यूसेज़ और कुकी डेटा', example: 'Pages visited, clicks, referrer' },
    { key: 'identity', en: 'ID / KYC documents', hi: 'पहचान / KYC दस्तावेज़', example: 'PAN, Aadhaar (as permitted by law)' },
    { key: 'support', en: 'Support messages & recordings', hi: 'सपोर्ट संदेश और रिकॉर्डिंग', example: 'Chats, call notes, tickets' },
    { key: 'employment', en: 'Employment / resume data', hi: 'नौकरी / रिज़्यूमे डेटा', example: 'CV, work history' }
  ];

  var PURPOSES = [
    { key: 'service', en: 'Providing the service / order', hi: 'सेवा या ऑर्डर देना', desc: 'Account, order, delivery, invoicing, support.' },
    { key: 'payments', en: 'Payments & fraud prevention', hi: 'पेमेंट और फ़्रॉड रोकना', desc: 'Gateways, refunds, risk checks.' },
    { key: 'analytics', en: 'Analytics (non-essential)', hi: 'एनालिटिक्स (गैर-ज़रूरी)', desc: 'Understand which pages are used. Loaded only after consent.' },
    { key: 'marketing', en: 'Marketing & ads', hi: 'मार्केटिंग और ऐड्स', desc: 'Offers, retargeting, ad measurement. Loaded only after consent.' },
    { key: 'functional', en: 'Preferences', hi: 'प्राफ़रेंस', desc: 'Remember language, theme and other choices.' },
    { key: 'legal', en: 'Legal & compliance', hi: 'कानूनी व अनुपालन', desc: 'Records the law requires us to keep.' }
  ];

  function t(kind, key, lang) {
    var list = kind === 'data' ? DATA_CATEGORIES : PURPOSES;
    for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i][lang || 'en'];
    return key;
  }

  function defaultConfig() {
    return {
      version: 1,
      business: { name: 'Sharma Traders', website: 'https://example.in', entityType: 'Proprietorship', email: 'hello@example.in' },
      grievance: { name: '', email: '', dpoName: '', dpoEmail: '' },
      data: { categories: ['name', 'phone', 'email', 'device', 'usage'], other: '' },
      purposes: { service: true, payments: true, analytics: true, marketing: true, functional: true, legal: true },
      processors: [],
      retention: { period: '24 months after your last interaction', basis: 'Order and tax records are kept longer where the law requires it.' },
      crossBorder: { transfers: false, countries: '', safeguards: '' },
      children: { dataOfChildren: false, tracking: false, ageCheck: false },
      options: { lang: 'en', theme: 'light', position: 'bottom', noticeUrl: '/privacy', widgetVersion: 1, expiryDays: 180, logUrl: '' },
      attest: { widgetInstalled: false, consentLog: false, breachProcess: false, noticePublished: false }
    };
  }

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function list(arr) { return arr || []; }
  function activePurposes(cfg) {
    var out = [];
    PURPOSES.forEach(function (p) { if (cfg.purposes && cfg.purposes[p.key]) out.push(p); });
    return out;
  }
  function activeCategories(cfg) {
    var out = [];
    DATA_CATEGORIES.forEach(function (d) { if (cfg.data && cfg.data.categories && cfg.data.categories.indexOf(d.key) > -1) out.push(d); });
    if (cfg.data && cfg.data.other && cfg.data.other.trim()) out.push({ key: 'other', en: cfg.data.other.trim(), hi: cfg.data.other.trim() });
    return out;
  }

  /* ---------- validation ---------- */
  function validateConfig(cfg) {
    var errs = [];
    function req(cond, field, msg) { if (!cond) errs.push({ field: field, msg: msg }); }
    var b = cfg.business || {};
    req(b.name && b.name.trim(), 'business.name', 'Business ka naam likho');
    req(b.website && /^https?:\/\//i.test(b.website.trim()), 'business.website', 'Website URL https:// se shuru ho');
    req(b.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email.trim()), 'business.email', 'Valid contact email daalo');
    var g = cfg.grievance || {};
    req(g.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(g.email.trim()), 'grievance.email', 'Grievance officer ka email zaroori hai (DPDP notice requirement)');
    req(activeCategories(cfg).length > 0, 'data.categories', 'Kam se kam ek data category chuno');
    req(activePurposes(cfg).length > 0, 'purposes', 'Kam se kam ek purpose chuno');
    req(cfg.retention && cfg.retention.period && cfg.retention.period.trim(), 'retention.period', 'Retention period likho');
    return errs;
  }

  /* ---------- embed snippet ---------- */
  function buildSnippet(cfg) {
    var o = cfg.options || {};
    var p = [];
    ['analytics', 'marketing', 'functional'].forEach(function (k) { if (cfg.purposes && cfg.purposes[k]) p.push(k); });
    var base = (o.scriptSrc || '/sahmati/sahmati.js').trim();
    var attrs = [
      'src="' + esc(base) + '"',
      'data-site="' + esc((cfg.business && cfg.business.name) || '') + '"',
      'data-notice-url="' + esc(o.noticeUrl || '/privacy') + '"',
      'data-grievance-email="' + esc((cfg.grievance && cfg.grievance.email) || '') + '"',
      'data-purposes="' + esc(p.join(',')) + '"',
      'data-lang="' + esc(o.lang === 'hi' ? 'hi' : 'en') + '"',
      'data-theme="' + esc(o.theme === 'dark' ? 'dark' : 'light') + '"',
      'data-position="' + esc(o.position === 'center' ? 'center' : 'bottom') + '"',
      'data-version="' + esc(String(o.widgetVersion || 1)) + '"'
    ];
    if (o.expiryDays && Number(o.expiryDays) !== 180) attrs.push('data-expiry-days="' + esc(String(o.expiryDays)) + '"');
    if (o.logUrl) attrs.push('data-log-url="' + esc(o.logUrl) + '"');
    var gate = p.length
      ? '\n\n<!-- Analytics / marketing scripts ko consent ke pehle load mat karo.\n     type="text/sahmati" lagao — consent milne par khud load honge. -->\n' +
        '<script type="text/sahmati" data-purpose="analytics" src="/your-analytics.js"></script>'
      : '';
    return '<!-- Sahmati consent widget — paste before </body> -->\n<script ' + attrs.join('\n        ') + '></script>' + gate;
  }

  function buildWidgetConfig(cfg) {
    var o = cfg.options || {};
    var pp = {};
    ['analytics', 'marketing', 'functional'].forEach(function (k) { pp[k] = !!(cfg.purposes && cfg.purposes[k]); });
    return {
      site: (cfg.business && cfg.business.name) || '',
      noticeUrl: o.noticeUrl || '/privacy',
      grievanceEmail: (cfg.grievance && cfg.grievance.email) || '',
      lang: o.lang === 'hi' ? 'hi' : 'en',
      theme: o.theme === 'dark' ? 'dark' : 'light',
      position: o.position === 'center' ? 'center' : 'bottom',
      version: Number(o.widgetVersion) || 1,
      expiryDays: Number(o.expiryDays) || 180,
      purposes: pp,
      logUrl: o.logUrl || ''
    };
  }

  /* ---------- notice (bilingual: English + Hindi, per DPDP Rules 2025 Rule 3) ---------- */
  function noticeEn(cfg) {
    var b = cfg.business || {}, g = cfg.grievance || {}, o = cfg.options || {};
    var cats = activeCategories(cfg), purs = activePurposes(cfg);
    var proc = list(cfg.processors).filter(function (x) { return x && x.name; });
    var today = new Date().toISOString().slice(0, 10);
    var L = [];
    L.push('<h1>Privacy Notice</h1>');
    L.push('<p class="meta">' + esc(b.name) + ' &middot; ' + esc(b.website) + ' &middot; Last updated: ' + today + ' &middot; Version ' + esc(String(o.widgetVersion || 1)) + '</p>');
    L.push('<h2>1. Who we are</h2>');
    L.push('<p><strong>' + esc(b.name) + '</strong> ("we", "us") is the Data Fiduciary for the personal data described in this notice. We process your digital personal data in accordance with the Digital Personal Data Protection Act, 2023 and the rules made under it.</p>');
    L.push('<p><strong>Contact:</strong> <a href="mailto:' + esc(b.email) + '">' + esc(b.email) + '</a></p>');
    L.push('<p><strong>Grievance Officer:</strong> ' + esc(g.name || 'Appointed Officer') + ' &middot; <a href="mailto:' + esc(g.email) + '">' + esc(g.email) + '</a>' + (g.dpoName ? '<br><strong>Data Protection Officer:</strong> ' + esc(g.dpoName) + ' &middot; <a href="mailto:' + esc(g.dpoEmail || g.email) + '">' + esc(g.dpoEmail || g.email) + '</a>' : '') + '</p>');
    L.push('<h2>2. What personal data we collect</h2><ul>');
    cats.forEach(function (c) { L.push('<li><strong>' + esc(c.en) + '</strong> — for example: ' + esc(c.example) + '</li>'); });
    L.push('</ul>');
    L.push('<h2>3. Why we use it (purposes)</h2><ul>');
    purs.forEach(function (p) { L.push('<li><strong>' + esc(p.en) + '</strong> — ' + esc(p.desc) + '</li>'); });
    L.push('</ul>');
    L.push('<p>We do not use your personal data for any purpose other than those listed above without first updating this notice and, where required, taking fresh consent.</p>');
    L.push('<h2>4. Consent and how to withdraw it</h2>');
    L.push('<p>Where we rely on consent, you give it through the consent banner on this website. Consent is free, specific, informed and unconditional. You can withdraw it at any time with the same ease, using the <strong>"Privacy settings"</strong> link on the site, or by emailing <a href="mailto:' + esc(g.email) + '">' + esc(g.email) + '</a>. Withdrawing consent will not affect processing already done, but we will stop processing for that purpose. Cookies used for analytics or marketing load only after you allow them.</p>');
    L.push('<h2>5. Your rights and how to use them</h2>');
    L.push('<p>You may ask us to: (a) <strong>access</strong> a summary of the personal data we hold about you and who we shared it with; (b) <strong>correct</strong> inaccurate or incomplete data; (c) <strong>erase</strong> your data; and (d) <strong>nominate</strong> another person to exercise these rights on your behalf in case of death or incapacity. Write to <a href="mailto:' + esc(g.email) + '">' + esc(g.email) + '</a> with the subject line "Data Principal Request". We will verify your identity and respond within the time required by law.</p>');
    L.push('<h2>6. Complaints</h2>');
    L.push('<p>If you are not satisfied with our response, you may complain to the <strong>Data Protection Board of India</strong> in the manner notified by the Ministry of Electronics and Information Technology.</p>');
    L.push('<h2>7. How long we keep data</h2><p>' + esc(cfg.retention.period) + '. ' + esc(cfg.retention.basis || '') + '</p>');
    L.push('<h2>8. Who we share it with</h2>');
    if (proc.length) {
      L.push('<p>We use the following processors who handle data on our behalf under contract:</p><ul>');
      proc.forEach(function (p) { L.push('<li>' + esc(p.name) + ' — ' + esc(p.purpose || 'service delivery') + (p.country ? ' (' + esc(p.country) + ')' : '') + '</li>'); });
      L.push('</ul><p>We may also share data where the law requires it, or with your consent.</p>');
    } else {
      L.push('<p>We do not share your personal data with third parties except where needed to deliver the service you asked for, or where the law requires it.</p>');
    }
    if (cfg.crossBorder && cfg.crossBorder.transfers) {
      L.push('<h2>9. Transfers outside India</h2><p>Some of our processors store data outside India' + (cfg.crossBorder.countries ? ' (including ' + esc(cfg.crossBorder.countries) + ')' : '') + '. ' + esc(cfg.crossBorder.safeguards || 'We use contractual and technical safeguards for such transfers, and we do not transfer data to any country restricted by the Central Government.') + '</p>');
    }
    if (cfg.children && cfg.children.dataOfChildren) {
      L.push('<h2>10. Children\'s data</h2><p>Our services are not directed at children. ' + (cfg.children.tracking ? '' : 'We do not undertake tracking or behavioural monitoring of, or targeted advertising directed at, children. ') + (cfg.children.ageCheck ? 'We take reasonable steps to check age before collecting data.' : '') + '</p>');
    }
    L.push('<h2>Security</h2><p>We take reasonable security safeguards, as required by law, to protect your personal data. If a personal data breach occurs, we will notify you and the Data Protection Board of India in the manner required by law.</p>');
    L.push('<h2>Changes to this notice</h2><p>We may update this notice. The latest version is always at this URL, with the date and version shown above. If a change affects what we do with your data, we will ask for fresh consent.</p>');
    return L.join('\n');
  }

  function noticeHi(cfg) {
    var b = cfg.business || {}, g = cfg.grievance || {};
    var cats = activeCategories(cfg), purs = activePurposes(cfg);
    var L = [];
    L.push('<h1>प्राइवेसी नोटिस</h1>');
    L.push('<p class="meta">' + esc(b.name) + ' &middot; ' + esc(b.website) + '</p>');
    L.push('<h2>1. हम कौन हैं</h2><p><strong>' + esc(b.name) + '</strong> इस नोटिस में बताए गए डेटा का डेटा फ़िड्यूशियरी है। हम आपका डिजिटल पर्सनल डेटा डिजिटल पर्सनल डेटा प्रोटेक्शन एक्ट, 2023 और उसके नियमों के अनुसार ही इस्तेमाल करते हैं।</p>');
    L.push('<p><strong>संपर्क:</strong> <a href="mailto:' + esc(b.email) + '">' + esc(b.email) + '</a><br><strong>शिकायत अधिकारी:</strong> ' + esc(g.name || 'नियुक्त अधिकारी') + ' &middot; <a href="mailto:' + esc(g.email) + '">' + esc(g.email) + '</a></p>');
    L.push('<h2>2. हम कौन सा डेटा लेते हैं</h2><ul>');
    cats.forEach(function (c) { L.push('<li><strong>' + esc(c.hi || c.en) + '</strong> — जैसे: ' + esc(c.example) + '</li>'); });
    L.push('</ul>');
    L.push('<h2>3. किस लिए इस्तेमाल करते हैं</h2><ul>');
    purs.forEach(function (p) { L.push('<li><strong>' + esc(p.hi || p.en) + '</strong> — ' + esc(p.desc) + '</li>'); });
    L.push('</ul>');
    L.push('<h2>4. सहमति और सहमति वापस लेना</h2><p>जहाँ हम सहमति पर निर्भर हैं, वहाँ आप साइट के बैनर से सहमति देते हैं। आप कभी भी <strong>"प्राइवेसी सेटिंग्स"</strong> लिंक से या <a href="mailto:' + esc(g.email) + '">' + esc(g.email) + '</a> पर ईमेल कर सहमति वापस ले सकते हैं। एनालिटिक्स और मार्केटिंग कुकीज़ आपकी अनुमति के बाद ही लोड होती हैं।</p>');
    L.push('<h2>5. आपके अधिकार</h2><p>आप हमसे अपने डेटा की <strong>जानकारी (access)</strong>, <strong>सुधार (correction)</strong>, <strong>मिटाने (erasure)</strong> और कानून में बताई परिस्थितियों में किसी अन्य व्यक्ति को <strong>नामित (nomination)</strong> करने की मांग कर सकते हैं। ईमेल विषय "Data Principal Request" रखें।</p>');
    L.push('<h2>6. शिकायत</h2><p>हमारे जवाब से संतुष्ट न होने पर आप <strong>डेटा प्रोटेक्शन बोर्ड ऑफ़ इंडिया</strong> में शिकायत कर सकते हैं, जैसा इलेक्ट्रॉनिक्स और सूचना प्रौद्योगिकी मंत्रालय द्वारा अधिसूचित किया जाए।</p>');
    L.push('<h2>7. डेटा कितने समय तक रखते हैं</h2><p>' + esc(cfg.retention.period) + '</p>');
    L.push('<h2>8. डेटा किसके साथ साझा होता है</h2><p>' + (list(cfg.processors).filter(function (x) { return x && x.name; }).map(function (p) { return esc(p.name) + ' (' + esc(p.purpose || 'सेवा') + ')'; }).join(', ') || 'हम आपका डेटा तीसरे पक्ष के साथ साझा नहीं करते, सिवाय सेवा देने या कानून के अनुसार।') + '</p>');
    if (cfg.crossBorder && cfg.crossBorder.transfers) L.push('<h2>9. भारत के बाहर डेटा</h2><p>कुछ प्रोसेसर का डेटा भारत के बाहर' + (cfg.crossBorder.countries ? ' (' + esc(cfg.crossBorder.countries) + ')' : '') + ' स्टोर होता है। हम अनुबंध और तकनीकी सुरक्षा उपाय अपनाते हैं।</p>');
    if (cfg.children && cfg.children.dataOfChildren) L.push('<h2>10. बच्चों का डेटा</h2><p>हमारी सेवाएँ बच्चों के लिए नहीं हैं। हम बच्चों की ट्रैकिंग या टारगेटेड ऐड नहीं करते।</p>');
    L.push('<h2>सुरक्षा</h2><p>हम कानून के अनुसार उचित सुरक्षा उपाय अपनाते हैं। डेटा ब्रीच होने पर हम आपको और डेटा प्रोटेक्शन बोर्ड को कानून में बताए तरीके से सूचित करेंगे।</p>');
    return L.join('\n');
  }

  function buildNoticeHtml(cfg) {
    var b = cfg.business || {}, o = cfg.options || {};
    var style = [
      'body{margin:0;background:#F8FAFC;color:#0F172A;font:16px/1.65 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Noto Sans Devanagari",Arial,sans-serif}',
      '.wrap{max-width:760px;margin:0 auto;padding:40px 22px 64px}',
      '.card{background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:34px 30px}',
      'h1{font-size:28px;margin:0 0 6px;letter-spacing:-.02em}',
      'h2{font-size:18px;margin:28px 0 8px;letter-spacing:-.01em}',
      '.meta{color:#64748B;font-size:13.5px;margin:0 0 8px}',
      'ul{padding-left:22px;margin:8px 0}li{margin:4px 0}',
      'a{color:#0F766E}',
      'hr{border:0;border-top:1px solid #E2E8F0;margin:36px 0}',
      '.lang{display:inline-block;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#0F766E;background:#ECFDF5;border:1px solid #A7F3D0;padding:3px 9px;border-radius:999px;margin-bottom:14px}',
      '.foot{margin-top:30px;color:#64748B;font-size:12.5px}',
      '@media print{body{background:#fff}.card{border:0;padding:0}.wrap{padding:0}}'
    ].join('\n');
    var html = '<!DOCTYPE html>\n<html lang="' + (o.lang === 'hi' ? 'hi' : 'en') + '">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Privacy Notice — ' + esc(b.name) + '</title>\n<style>\n' + style + '\n</style>\n</head>\n<body>\n<div class="wrap"><div class="card">\n';
    html += '<span class="lang">English</span>\n' + noticeEn(cfg) + '\n<hr>\n<span class="lang">हिन्दी</span>\n' + noticeHi(cfg);
    html += '\n<p class="foot">This notice is generated from a Sahmati configuration. It is a template and general information, not legal advice — have it reviewed for your business before publishing.</p>\n';
    html += '</div></div>\n</body>\n</html>';
    return html;
  }

  /* ---------- readiness (self-assessment, NOT a certification) ---------- */
  function buildReadiness(cfg) {
    var b = cfg.business || {}, g = cfg.grievance || {}, o = cfg.options || {}, a = cfg.attest || {};
    var checks = [];
    function add(id, label, ok, weight, fix, na) {
      checks.push({ id: id, label: label, status: na ? 'na' : (ok ? 'pass' : 'fail'), weight: na ? 0 : weight, fix: fix });
    }
    add('notice-url', 'Privacy notice ek public URL par live hai', !!(o.noticeUrl && o.noticeUrl.trim()), 10, 'Website par /privacy page publish karo aur usi link ko noticeUrl me daalo.');
    add('notice-published', 'Notice ki copy site par publish ho chuki hai (self-check)', !!a.noticePublished, 5, 'Generated notice ko site par daalo aur "notice published" tick karo.');
    add('griev-email', 'Grievance officer ka email diya hai', !!(g.email && g.email.trim()), 10, 'Ek email (jaise privacy@yourdomain.in) appoint karo. Section 5 notice me iski zarurat hai.');
    add('griev-name', 'Grievance officer ka naam diya hai', !!(g.name && g.name.trim()), 5, 'Officer ka naam notice me likho.');
    add('data-list', 'Personal data ki itemised list hai', activeCategories(cfg).length > 0, 10, 'Studio me apni site par collect hone wale data categories tick karo.');
    add('purposes', 'Har purpose clearly likha hai', activePurposes(cfg).length > 0, 10, 'Har data ka purpose map karo.');
    add('widget', 'Consent widget site par laga hai', !!a.widgetInstalled, 15, 'Embed snippet ko </body> se pehle paste karo aur ek baar test karo.');
    add('gating', 'Analytics/marketing scripts consent ke bina load nahi hoti', !!a.widgetInstalled, 5, 'Scripts ko type="text/sahmati" data-purpose="analytics" se gate karo.');
    add('consent-log', 'Consent records save ho rahe hain', !!(o.logUrl && o.logUrl.trim()) || !!a.consentLog, 10, 'logUrl set karo (apna endpoint) ya kam se kam browser export se log rakho.');
    add('retention', 'Retention period likha hai', !!(cfg.retention && cfg.retention.period && cfg.retention.period.trim()), 10, 'Kitne time tak data rakhoge, likho.');
    add('processors', 'Third-party processors ki list hai', list(cfg.processors).filter(function (x) { return x && x.name; }).length > 0, 5, 'Analytics, payment gateway, email tool — sab processors naam se likho.', !activePurposes(cfg).some(function (p) { return p.key !== 'service' && p.key !== 'legal'; }));
    add('breach', 'Breach notification ka process tay hai', !!a.breachProcess, 5, 'Ek simple runbook banao: kisko batana hai, kitni jaldi, kaun se logs.');
    var hasChildren = !!(cfg.children && cfg.children.dataOfChildren);
    add('children', 'Children ka data: koi tracking nahi' + (hasChildren ? '' : ' (not applicable)'), hasChildren ? !cfg.children.tracking : true, 5, 'Bachchon ka data ho to behavioural tracking band rakho aur age check lagao.', !hasChildren);
    add('withdraw', 'Consent withdraw karna aasan hai', !!a.widgetInstalled, 5, 'Widget ka "Privacy settings" link footer me rakho taki user choice badal sake.');
    var total = 0, got = 0;
    checks.forEach(function (c) { if (c.status !== 'na') { total += c.weight; if (c.status === 'pass') got += c.weight; } });
    var score = total ? Math.round((got / total) * 100) : 0;
    return { score: score, checks: checks };
  }

  /* ---------- consent log ---------- */
  var CSV_COLS = ['consent_id', 'timestamp', 'site', 'version', 'source', 'necessary', 'analytics', 'marketing', 'functional'];
  function recordsToCsv(records) {
    var rows = [CSV_COLS.join(',')];
    list(records).forEach(function (r) {
      if (!r || !r.choices) return;
      rows.push([
        r.id || '', r.ts || '', r.site || '', r.v == null ? '' : r.v, r.source || '',
        'true',
        r.choices.analytics ? 'true' : 'false',
        r.choices.marketing ? 'true' : 'false',
        r.choices.functional ? 'true' : 'false'
      ].map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','));
    });
    return rows.join('\n');
  }

  return {
    DATA_CATEGORIES: DATA_CATEGORIES,
    PURPOSES: PURPOSES,
    defaultConfig: defaultConfig,
    validateConfig: validateConfig,
    buildSnippet: buildSnippet,
    buildWidgetConfig: buildWidgetConfig,
    buildNoticeHtml: buildNoticeHtml,
    buildReadiness: buildReadiness,
    recordsToCsv: recordsToCsv,
    activePurposes: activePurposes,
    activeCategories: activeCategories,
    CSV_COLS: CSV_COLS,
    esc: esc,
    t: t
  };
});
