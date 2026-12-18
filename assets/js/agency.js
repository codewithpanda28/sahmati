/* Sahmati Agency Console — manage a client list in localStorage, reuse core for the kit. */
(function () {
  'use strict';
  var Core = window.SahmatiCore;
  var KEY = 'sahmati_agency_v1';
  var STUDIO_KEY = 'sahmati_studio_cfg';
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  function blankState() {
    return {
      agency: { name: '', email: '', phone: '' },
      clients: [],
      activeId: null
    };
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && Array.isArray(s.clients)) return Object.assign(blankState(), s);
      }
    } catch (e) {}
    return blankState();
  }
  var state = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  var toastTimer;
  function toast(msg) {
    var el = $('#toast');
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 1800);
  }
  function uid() { return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function esc(s) { return Core.esc(s); }

  function newClient() {
    var c = Core.defaultConfig();
    c.business.name = 'Naya Client';
    c.business.website = 'https://';
    c.business.email = '';
    c.grievance.email = '';
    c.id = uid();
    c.addedAt = new Date().toISOString().slice(0, 10);
    return c;
  }
  function active() {
    for (var i = 0; i < state.clients.length; i++) if (state.clients[i].id === state.activeId) return state.clients[i];
    return null;
  }

  /* ---------- list ---------- */
  function renderList() {
    var box = $('#clientList');
    $('#clientCount').textContent = state.clients.length + (state.clients.length === 1 ? ' client' : ' clients');
    if (!state.clients.length) {
      box.innerHTML = '<p class="small muted" style="padding:10px 8px;margin:0">Abhi koi client nahi. "+ Client add karo" se pehla client banao — 3 field bharne hain, baaki Studio me.</p>';
      return;
    }
    box.innerHTML = state.clients.map(function (c) {
      var r = Core.buildReadiness(c);
      var cls = r.score >= 90 ? 'badge-ok' : (r.score >= 60 ? 'badge-warn' : 'badge-fail');
      var on = c.id === state.activeId ? ' style="background:var(--surface-2);border-radius:10px"' : '';
      return '<button type="button" data-client="' + esc(c.id) + '"' + on + ' style="display:flex;align-items:center;gap:10px;width:100%;text-align:left;border:0;background:transparent;padding:10px 8px;cursor:pointer;font:inherit;color:inherit;border-radius:10px">' +
        '<span style="flex:1;min-width:0"><b style="display:block;font-size:14px">' + esc(c.business.name || 'Untitled') + '</b>' +
        '<span class="tiny muted">' + esc(c.business.website || '') + '</span></span>' +
        '<span class="badge ' + cls + '">' + r.score + '%</span></button>';
    }).join('');
    $$('[data-client]', box).forEach(function (b) {
      b.addEventListener('click', function () { state.activeId = b.getAttribute('data-client'); save(); renderList(); renderDetail(); });
    });
  }

  /* ---------- detail ---------- */
  function renderDetail() {
    var c = active();
    var title = $('#detailTitle'), score = $('#detailScore'), body = $('#detailBody');
    if (!c) {
      title.textContent = 'Koi client select karo';
      score.textContent = '';
      body.innerHTML = '<p class="small muted" style="margin:0">Left se client chuno, ya "+ Client add karo" dabao.</p>';
      return;
    }
    var r = Core.buildReadiness(c);
    title.textContent = c.business.name || 'Untitled';
    score.textContent = r.score + '% ready';
    score.className = 'badge ' + (r.score >= 90 ? 'badge-ok' : (r.score >= 60 ? 'badge-warn' : 'badge-fail'));

    var fails = r.checks.filter(function (x) { return x.status === 'fail'; });
    var gaps = fails.length
      ? '<ul style="margin:6px 0 0;padding-left:18px">' + fails.map(function (f) { return '<li class="small" style="margin:5px 0"><b>' + esc(f.label) + '</b><br><span class="muted">' + esc(f.fix || '') + '</span></li>'; }).join('') + '</ul>'
      : '<p class="small" style="color:var(--ok);margin:6px 0 0">Sab checks pass hain 🎉</p>';

    body.innerHTML =
      '<p class="small muted" style="margin:0 0 4px">' + esc(c.business.website || '') + ' · ' + esc(c.business.email || 'koi email nahi') + ' · grievance: ' + esc(c.grievance.email || '—') + '</p>' +
      '<h4 style="font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);margin:16px 0 0">Gaps</h4>' + gaps +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px">' +
        '<button class="btn btn-sm btn-primary" type="button" data-act="report">Monthly report (PDF)</button>' +
        '<button class="btn btn-sm" type="button" data-act="notice">Notice download</button>' +
        '<button class="btn btn-sm" type="button" data-act="snippet">Snippet copy</button>' +
        '<button class="btn btn-sm" type="button" data-act="studio">Studio me kholo</button>' +
        '<button class="btn btn-sm" type="button" data-act="delete" style="margin-left:auto;color:var(--danger)">Delete</button>' +
      '</div>' +
      '<details style="margin-top:14px"><summary class="small" style="cursor:pointer;font-weight:600">Embed snippet</summary><pre class="code" style="margin-top:8px" id="agSnippet">' + esc(Core.buildSnippet(c)) + '</pre></details>' +
      '<div class="callout small" style="margin-top:14px">Deep edit (data categories, purposes, processors, attestations) <b>Studio</b> me hota hai — "Studio me kholo" dabao, wahan save karke wapas aao; yahan score turant update ho jayega.</div>';

    $$('[data-act]', body).forEach(function (b) {
      b.addEventListener('click', function () { act(b.getAttribute('data-act'), c); });
    });
  }

  /* ---------- actions ---------- */
  function act(a, c) {
    if (a === 'snippet') {
      copy(Core.buildSnippet(c), 'Snippet copied');
    } else if (a === 'notice') {
      download((c.business.name || 'client').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-privacy-notice.html', Core.buildNoticeHtml(c), 'text/html;charset=utf-8');
      toast('Notice download ho gaya');
    } else if (a === 'studio') {
      try { localStorage.setItem(STUDIO_KEY, JSON.stringify(c)); } catch (e) {}
      location.href = 'studio.html';
    } else if (a === 'delete') {
      if (!window.confirm('"' + (c.business.name || 'client') + '" ko list se hata dein?')) return;
      state.clients = state.clients.filter(function (x) { return x.id !== c.id; });
      state.activeId = state.clients.length ? state.clients[0].id : null;
      save(); renderList(); renderDetail(); toast('Client hata diya');
    } else if (a === 'report') {
      openReport(c);
    }
  }

  function openReport(c) {
    var r = Core.buildReadiness(c);
    var ag = state.agency;
    var agName = ag.name || 'Sahmati Agency';
    var today = new Date().toISOString().slice(0, 10);
    var rows = r.checks.map(function (x) {
      var mark = x.status === 'pass' ? '✓' : (x.status === 'fail' ? '✗' : '–');
      return '<tr><td style="width:22px;font-weight:800">' + mark + '</td><td>' + esc(x.label) + (x.status === 'fail' && x.fix ? '<br><span class="muted">' + esc(x.fix) + '</span>' : '') + '</td></tr>';
    }).join('');
    var cats = Core.activeCategories(c).map(function (x) { return x.en; }).join(', ');
    var purs = Core.activePurposes(c).map(function (x) { return x.en; }).join(', ');
    var html = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>' + esc(c.business.name) + ' — DPDP Readiness Report</title>' +
      '<link rel="icon" href="data:,"><style>' +
      'body{margin:0;background:#fff;color:#0F172A;font:14px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif}' +
      '.wrap{max-width:760px;margin:34px auto;padding:0 24px}' +
      '.top{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #0F172A;padding-bottom:12px;margin-bottom:20px}' +
      '.top b{font-size:18px;letter-spacing:-.02em}.top span{font-size:12px;color:#64748B}' +
      'h1{font-size:26px;letter-spacing:-.02em;margin:0 0 2px}.muted{color:#64748B}.score{font-size:46px;font-weight:800;letter-spacing:-.03em;margin:8px 0 0}' +
      'h2{font-size:13px;text-transform:uppercase;letter-spacing:.07em;color:#0F766E;margin:24px 0 6px}' +
      'table{width:100%;border-collapse:collapse}td{border-bottom:1px solid #E2E8F0;padding:8px 6px;vertical-align:top}td.muted{font-size:12px}' +
      '.fine{font-size:11.5px;color:#64748B;margin-top:26px;border-top:1px solid #E2E8F0;padding-top:10px}' +
      '@media print{@page{size:A4;margin:14mm 14mm}.wrap{margin:0;max-width:none;padding:0}}' +
      '</style></head><body><div class="wrap">' +
      '<div class="top"><div><b>' + esc(agName) + '</b><br><span>' + esc(ag.email || '') + (ag.phone ? ' · ' + esc(ag.phone) : '') + '</span></div>' +
      '<span>' + today + '</span></div>' +
      '<h1>DPDP Readiness Report</h1><div class="muted">' + esc(c.business.name) + ' · ' + esc(c.business.website || '') + '</div>' +
      '<div class="score">' + r.score + '%</div><div class="muted">Self-assessment under DPDP Act 2023 &amp; DPDP Rules 2025 — not a legal certificate.</div>' +
      '<h2>Checklist</h2><table>' + rows + '</table>' +
      '<h2>Data categories</h2><p>' + esc(cats || '—') + '</p>' +
      '<h2>Purposes</h2><p>' + esc(purs || '—') + '</p>' +
      '<h2>Retention</h2><p>' + esc(c.retention.period || '—') + '</p>' +
      '<h2>Grievance officer</h2><p>' + esc(c.grievance.name || '—') + ' · ' + esc(c.grievance.email || '—') + '</p>' +
      '<p class="fine">Prepared by ' + esc(agName) + ' using Sahmati. This is a self-assessment template, not legal advice or a compliance certificate. Review with a lawyer before relying on it.</p>' +
      '</div></body></html>';

    var w = window.open('', '_blank');
    if (!w) {
      download((c.business.name || 'client').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-readiness-report.html', html, 'text/html;charset=utf-8');
      toast('Popup blocked — report download ho gayi');
      return;
    }
    w.document.write(html); w.document.close();
    setTimeout(function () { try { w.focus(); w.print(); } catch (e) {} }, 250);
  }

  function copy(text, msg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(msg); }, fallback);
    } else fallback();
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast(msg); } catch (e) {}
      ta.remove();
    }
  }
  function download(name, text, type) {
    var blob = new Blob([text], { type: type || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a'); a.href = url; a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 400);
  }

  /* ---------- boot ---------- */
  function boot() {
    var ag = state.agency || {};
    $('#agName').value = ag.name || '';
    $('#agEmail').value = ag.email || '';
    $('#agPhone').value = ag.phone || '';
    [['#agName', 'name'], ['#agEmail', 'email'], ['#agPhone', 'phone']].forEach(function (p) {
      $(p[0]).addEventListener('input', function () { state.agency[p[1]] = $(p[0]).value; save(); });
    });

    $('#addClient').addEventListener('click', function () {
      var c = newClient();
      state.clients.push(c);
      state.activeId = c.id;
      save(); renderList(); renderDetail();
      // jump straight into Studio for the 3 fields
      try { localStorage.setItem(STUDIO_KEY, JSON.stringify(c)); } catch (e) {}
      location.href = 'studio.html';
    });

    // If the user edited the active client in Studio and came back, refresh it.
    try {
      var studioCfg = JSON.parse(localStorage.getItem(STUDIO_KEY) || 'null');
      if (studioCfg && studioCfg.business) {
        for (var i = 0; i < state.clients.length; i++) {
          var cl = state.clients[i];
          var sameId = !!(studioCfg.id && cl.id === studioCfg.id);
          var sameBiz = !!(cl.business && studioCfg.business && cl.business.name === studioCfg.business.name && cl.business.website === studioCfg.business.website);
          if (sameId || sameBiz) {
            if (!studioCfg.id) studioCfg.id = cl.id;
            if (JSON.stringify(cl) !== JSON.stringify(studioCfg)) { state.clients[i] = studioCfg; save(); }
            break;
          }
        }
      }
    } catch (e) {}

    if (!state.activeId && state.clients.length) state.activeId = state.clients[0].id;
    renderList(); renderDetail();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
