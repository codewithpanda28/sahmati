/* Sahmati site scan — runs as a bookmarklet on ANY page.
 * Reads the page DOM, looks for trackers, forms, privacy notice and consent signals,
 * opens a report window. Nothing is uploaded anywhere.
 */
(function () {
  'use strict';

  var TRACKERS = [
    ['Google Analytics / gtag', /googletagmanager\.com\/gtag|google-analytics\.com|\bgtag\s*\(|\bga\s*\(/i],
    ['Google Tag Manager', /googletagmanager\.com\/gtm\.js/i],
    ['Meta Pixel', /connect\.facebook\.net|\bfbq\s*\(/i],
    ['Hotjar', /static\.hotjar\.com/i],
    ['Microsoft Clarity', /clarity\.ms/i],
    ['LinkedIn Insight', /snap\.licdn\.com/i],
    ['TikTok Pixel', /analytics\.tiktok\.com/i],
    ['Google Ads conversion', /googleadservices\.com|\/gtag\/js\?id=AW-/i]
  ];

  var CONSENT_TOOLS = /cookieyes|cookiebot|onetrust|termly|osano|iubenda|sahmati|consentmanager|quantcast|cookie-?banner|consent-banner/i;

  function collect(doc) {
    var html = doc.documentElement.outerHTML;
    var links = [].map.call(doc.querySelectorAll('a[href]'), function (a) { return a.getAttribute('href') || ''; });
    var scripts = [].map.call(doc.querySelectorAll('script[src]'), function (s) { return s.getAttribute('src') || ''; });
    var forms = [].map.call(doc.querySelectorAll('form'), function (f) {
      return {
        action: f.getAttribute('action') || '',
        fields: f.querySelectorAll('input:not([type=hidden]),textarea,select').length,
        email: !!f.querySelector('input[type=email],input[name*=email i],input[placeholder*=email i]'),
        phone: !!f.querySelector('input[type=tel],input[name*=phone i],input[name*=mobile i],input[placeholder*=phone i]')
      };
    });
    var text = ((doc.body && doc.body.innerText) || '').slice(0, 30000);
    return { url: location.href, host: location.hostname, title: doc.title, html: html, links: links, scripts: scripts, forms: forms, text: text };
  }

  function analyze(d) {
    var out = { url: d.url, host: d.host, title: d.title, trackers: [], forms: [], checks: [], gaps: [] };

    TRACKERS.forEach(function (t) { if (t[1].test(d.html)) out.trackers.push(t[0]); });

    var hasPrivacyLink = d.links.some(function (h) { return /privacy|data[-_]?protection|dpdp/i.test(h); });
    var hasConsentTool = CONSENT_TOOLS.test(d.html);
    var txt = (d.text || '').toLowerCase();

    out.checks.push({ label: 'Privacy policy / privacy notice link', ok: hasPrivacyLink, fix: 'Footer/notice me privacy page ka link nahi mila.' });
    out.checks.push({ label: 'Consent banner / CMP signal', ok: hasConsentTool, fix: 'Koi consent tool ya banner ka signal nahi mila.' });

    var noticeChecks = [
      ['Notice me grievance officer / grievance redressal ka zikr', /grievance|redressal|complaint/i],
      ['Notice me Data Protection Board of India ka zikr', /data protection board/i],
      ['Notice me rights — access / correction / erasure', /access|correct|erase|erasure|delete/i],
      ['Notice me data categories ki list', /we collect|personal data|information we/i]
    ];
    var noticeHits = 0;
    noticeChecks.forEach(function (nc) { var ok = hasPrivacyLink && nc[1].test(d.html); if (ok) noticeHits++; out.checks.push({ label: nc[0] + (hasPrivacyLink ? '' : ' (privacy page tak nahi dekha — sirf homepage check hua)'), ok: ok, fix: nc[0] + ' add karo.' }); });

    var personalForms = d.forms.filter(function (f) { return f.fields > 0; });
    out.forms = personalForms.map(function (f) { return { action: f.action || '(same page)', fields: f.fields, email: f.email, phone: f.phone }; });
    var collectsPII = personalForms.some(function (f) { return f.email || f.phone; }) || /wa\.me|api\.whatsapp\.com/i.test(d.html);
    out.collectsPII = collectsPII;

    if (out.trackers.length && !hasConsentTool) out.gaps.push(out.trackers.length + ' tracker mile (' + out.trackers.join(', ') + '), aur koi consent banner nahi mila — ye consent se pehle chal rahe honge.');
    if (!hasPrivacyLink) out.gaps.push('Privacy notice ka link site par nahi mila.');
    else if (noticeHits < 2) out.gaps.push('Privacy page link to hai, par homepage text me DPDP ke notice items nahi mile (privacy page ka pura text alag se check karo).');
    if (out.forms.length && !hasPrivacyLink) out.gaps.push(personalForms.length + ' form mile jo data lete hain, aur privacy notice ka link nahi hai.');
    if (collectsPII && !hasPrivacyLink) out.gaps.push('Site par email/phone/WhatsApp se personal data aa raha hai — notice + consent zaroori hai.');
    if (!out.gaps.length) out.gaps.push('Homepage par koi obvious gap nahi mila. Privacy page ka text aur network requests alag se check karo — ye scan sirf homepage dekhta hai.');

    out.noticeScore = hasPrivacyLink ? noticeHits + '/4' : '0/4 (link nahi mila)';
    return out;
  }

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function summaryText(r) {
    var L = [];
    L.push('Sahmati site scan — ' + r.host);
    L.push('Date: ' + new Date().toISOString().slice(0, 10));
    L.push('');
    L.push('Trackers mile: ' + (r.trackers.length ? r.trackers.join(', ') : 'koi nahi'));
    L.push('Forms (data lene wale): ' + (r.forms.length ? r.forms.length : 0));
    L.push('');
    L.push('GAPS:');
    r.gaps.forEach(function (g) { L.push('- ' + g); });
    L.push('');
    L.push('Checklist:');
    r.checks.forEach(function (c) { L.push((c.ok ? 'OK ' : 'MISSING ') + c.label); });
    L.push('');
    L.push('Ye homepage ka automated scan hai — legal audit nahi. Fix: Sahmati se 5 minute me notice + consent banner.');
    return L.join('\n');
  }

  function reportHtml(r) {
    var gapHtml = r.gaps.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('');
    var trackerHtml = r.trackers.length ? r.trackers.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join(' ') : '<span class="muted">Koi common tracker homepage HTML me nahi mila.</span>';
    var checkHtml = r.checks.map(function (c) {
      return '<tr><td class="' + (c.ok ? 'ok' : 'no') + '">' + (c.ok ? '✓' : '✗') + '</td><td>' + esc(c.label) + '</td></tr>';
    }).join('');
    var formHtml = r.forms.length ? r.forms.map(function (f) {
      return '<tr><td>' + esc(f.action) + '</td><td>' + f.fields + '</td><td>' + (f.email ? 'email ' : '') + (f.phone ? 'phone' : '') + '</td></tr>';
    }).join('') : '<tr><td colspan="3" class="muted">Koi form nahi mila.</td></tr>';
    return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sahmati scan — ' + esc(r.host) + '</title><style>' +
      'body{margin:0;background:#F8FAFC;color:#0F172A;font:15px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Noto Sans Devanagari",Arial,sans-serif}' +
      '.wrap{max-width:760px;margin:0 auto;padding:30px 20px 50px}h1{font-size:26px;letter-spacing:-.02em;margin:0 0 4px}h2{font-size:15px;text-transform:uppercase;letter-spacing:.06em;color:#0F766E;margin:26px 0 8px}' +
      '.muted{color:#64748B}.card{background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:18px 20px;margin-top:14px}' +
      'ul{margin:6px 0 0;padding-left:20px}li{margin:6px 0}.tag{display:inline-block;background:#FEF3C7;border:1px solid #FDE68A;color:#92400E;border-radius:999px;padding:2px 10px;font-size:12.5px;margin:2px 4px 2px 0}' +
      'table{width:100%;border-collapse:collapse;font-size:13.5px}td{padding:7px 6px;border-bottom:1px solid #E2E8F0;vertical-align:top}.ok{color:#15803D;font-weight:800}.no{color:#B91C1C;font-weight:800}' +
      'textarea{width:100%;min-height:170px;border:1px solid #CBD5E1;border-radius:10px;padding:10px;font:12.5px/1.5 ui-monospace,Menlo,Consolas,monospace;box-sizing:border-box}' +
      '.btn{display:inline-block;border:1px solid #0F766E;background:#0F766E;color:#fff;border-radius:9px;padding:9px 14px;font:inherit;font-weight:600;font-size:13.5px;cursor:pointer;text-decoration:none}' +
      '.btn2{background:#fff;color:#0F172A;border-color:#CBD5E1}.fine{font-size:12.5px;color:#64748B;margin-top:24px}' +
      '</style></head><body><div class="wrap">' +
      '<div class="muted" style="font-size:12.5px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:#0F766E">Sahmati site scan</div>' +
      '<h1>' + esc(r.host) + '</h1><div class="muted">' + esc(r.title || '') + ' · ' + new Date().toISOString().slice(0, 10) + '</div>' +
      '<div class="card"><h2 style="margin-top:0">Gaps jo dikhe</h2><ul>' + gapHtml + '</ul></div>' +
      '<div class="card"><h2 style="margin-top:0">Trackers (homepage HTML)</h2>' + trackerHtml + '</div>' +
      '<div class="card"><h2 style="margin-top:0">Notice checks — ' + esc(r.noticeScore) + '</h2><table>' + checkHtml + '</table></div>' +
      '<div class="card"><h2 style="margin-top:0">Forms</h2><table>' + formHtml + '</table></div>' +
      '<div class="card"><h2 style="margin-top:0">Copy-paste summary</h2><textarea id="sum" readonly>' + esc(summaryText(r)) + '</textarea>' +
      '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn" onclick="var t=document.getElementById(\'sum\');t.select();document.execCommand(\'copy\')">Copy summary</button>' +
      '<a class="btn btn2" href="https://codewithpanda28.github.io/sahmati/studio.html" target="_blank" rel="noopener">Studio kholo →</a></div></div>' +
      '<p class="fine">Ye ek automated homepage scan hai — sirf homepage ke HTML/text pe based. Legal audit nahi hai. Privacy page ka text, network requests aur consent behaviour alag se check karo. Sahmati ke saath 5 minute me notice + consent banner lag sakta hai.</p>' +
      '</div></body></html>';
  }

  window.__SahmatiScan = { collect: collect, analyze: analyze, reportHtml: reportHtml, summaryText: summaryText };

  if (window.__SAHMATI_SCAN_TEST__) return;

  var r = analyze(collect(document));
  var w = window.open('', '_blank');
  if (!w) { alert(summaryText(r)); return; }
  w.document.write(reportHtml(r));
  w.document.close();
})();
