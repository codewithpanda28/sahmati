/* Sahmati Consent Studio — UI logic. Depends on window.SahmatiCore. */
(function () {
  'use strict';
  var Core = window.SahmatiCore;
  var CFG_KEY = 'sahmati_studio_cfg';
  var PREVIEW_KEY = 'sahmati_preview_cfg';
  var cfg;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  /* ---------- config load/save ---------- */
  function load() {
    try {
      var raw = localStorage.getItem(CFG_KEY);
      if (raw) {
        var got = JSON.parse(raw);
        return Object.assign(Core.defaultConfig(), got);
      }
    } catch (e) {}
    return Core.defaultConfig();
  }
  function save() {
    try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch (e) {}
  }
  function getPath(obj, path) {
    return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj);
  }
  function setPath(obj, path, val) {
    var ks = path.split('.'), cur = obj;
    for (var i = 0; i < ks.length - 1; i++) {
      if (cur[ks[i]] == null || typeof cur[ks[i]] !== 'object') cur[ks[i]] = {};
      cur = cur[ks[i]];
    }
    cur[ks[ks.length - 1]] = val;
  }

  /* ---------- toast ---------- */
  var toastTimer;
  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 1900);
  }
  function copy(text, okMsg) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast(okMsg || 'Copied'); } catch (e) { toast('Copy failed — select karke copy karo'); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(okMsg || 'Copied'); }, fallback);
    } else fallback();
  }
  function download(name, text, type) {
    var blob = new Blob([text], { type: type || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 400);
  }

  /* ---------- dynamic form: chips ---------- */
  function buildChips() {
    var box = $('#catChips');
    box.innerHTML = '';
    Core.DATA_CATEGORIES.forEach(function (c) {
      var on = (cfg.data.categories || []).indexOf(c.key) > -1;
      var label = document.createElement('label');
      label.className = 'chip';
      var inp = document.createElement('input');
      inp.type = 'checkbox'; inp.checked = on; inp.setAttribute('data-cat', c.key);
      inp.addEventListener('change', function () {
        var arr = cfg.data.categories || [];
        if (inp.checked) { if (arr.indexOf(c.key) < 0) arr.push(c.key); }
        else arr = arr.filter(function (k) { return k !== c.key; });
        cfg.data.categories = arr;
        save(); refresh();
      });
      var sp = document.createElement('span');
      sp.textContent = c.en;
      label.appendChild(inp); label.appendChild(sp);
      box.appendChild(label);
    });
  }

  /* ---------- dynamic form: purposes ---------- */
  function buildPurposes() {
    var box = $('#purposeRows');
    box.innerHTML = '';
    Core.PURPOSES.forEach(function (p) {
      var row = document.createElement('div');
      row.className = 'switch-row';
      var txt = document.createElement('div');
      txt.className = 'switch-text';
      var b = document.createElement('b'); b.textContent = p.en + ' · ' + p.hi;
      var sp = document.createElement('span'); sp.textContent = p.desc;
      txt.appendChild(b); txt.appendChild(sp);
      var lab = document.createElement('label');
      lab.className = 'toggle';
      var inp = document.createElement('input');
      inp.type = 'checkbox'; inp.checked = !!cfg.purposes[p.key];
      inp.setAttribute('data-purpose', p.key);
      inp.setAttribute('aria-label', p.en);
      inp.addEventListener('change', function () { cfg.purposes[p.key] = inp.checked; save(); refresh(); });
      var i = document.createElement('i');
      lab.appendChild(inp); lab.appendChild(i);
      row.appendChild(txt); row.appendChild(lab);
      box.appendChild(row);
    });
  }

  /* ---------- dynamic form: processors ---------- */
  function buildProcessors() {
    var box = $('#procRows');
    box.innerHTML = '';
    (cfg.processors || []).forEach(function (p, idx) {
      var row = document.createElement('div');
      row.className = 'grid-2';
      row.style.gridTemplateColumns = '1.2fr 1fr 0.8fr auto';
      row.style.alignItems = 'end';
      ['name', 'purpose', 'country'].forEach(function (k) {
        var f = document.createElement('div');
        f.className = 'field';
        var inp = document.createElement('input');
        inp.type = 'text'; inp.placeholder = k === 'name' ? 'Razorpay' : (k === 'purpose' ? 'payments' : 'India');
        inp.value = p[k] || '';
        inp.setAttribute('aria-label', 'Processor ' + k);
        inp.addEventListener('input', function () { p[k] = inp.value; save(); refresh(); });
        f.appendChild(inp); row.appendChild(f);
      });
      var rm = document.createElement('button');
      rm.type = 'button'; rm.className = 'btn btn-sm'; rm.textContent = '×';
      rm.setAttribute('aria-label', 'Remove processor');
      rm.style.marginBottom = '14px';
      rm.addEventListener('click', function () {
        cfg.processors.splice(idx, 1); save(); buildProcessors(); refresh();
      });
      row.appendChild(rm);
      box.appendChild(row);
    });
    if (!(cfg.processors || []).length) {
      var hint = document.createElement('p');
      hint.className = 'hint'; hint.style.marginBottom = '10px';
      hint.textContent = 'Abhi koi processor nahi. Payment gateway, analytics, email/SMS tool — jo bhi aapka data dekhta hai, add karo.';
      box.appendChild(hint);
    }
  }

  /* ---------- static bindings ---------- */
  function bindStatic() {
    $$('[data-bind]').forEach(function (el) {
      var path = el.getAttribute('data-bind');
      if (el.type === 'checkbox') el.checked = !!getPath(cfg, path);
      else el.value = getPath(cfg, path) == null ? '' : getPath(cfg, path);
      var ev = (el.tagName === 'SELECT' || el.type === 'checkbox') ? 'change' : 'input';
      el.addEventListener(ev, function () {
        var val = el.type === 'checkbox' ? el.checked : el.value;
        setPath(cfg, path, val);
        if (path === 'options.theme' || path === 'options.lang') applyThemeSync();
        save(); refresh();
      });
    });
  }
  function applyThemeSync() { /* widget theme is independent of studio theme */ }

  /* ---------- preview iframe ---------- */
  var previewTimer;
  function pushPreview(force) {
    clearTimeout(previewTimer);
    previewTimer = setTimeout(function () {
      var w = Core.buildWidgetConfig(cfg);
      try {
        sessionStorage.setItem(PREVIEW_KEY, JSON.stringify(w));
      } catch (e) {}
      var f = $('#prev');
      if (!f) return;
      if (force || f.dataset.loaded === '1') {
        try { f.contentWindow.location.reload(); } catch (e) { f.src = 'preview.html?t=' + Date.now(); }
      } else {
        f.src = 'preview.html';
        f.dataset.loaded = '1';
      }
    }, force ? 0 : 550);
  }

  /* ---------- validation / progress ---------- */
  function renderErrors(errs) {
    $$('[data-err]').forEach(function (el) { el.classList.add('hide'); el.textContent = ''; });
    $$('.field-error').forEach(function (el) { el.classList.remove('field-error'); });
    errs.forEach(function (e) {
      var box = document.querySelector('[data-err="' + e.field + '"]');
      if (box) { box.textContent = e.msg; box.classList.remove('hide'); }
      var inp = document.querySelector('[data-bind="' + e.field + '"]');
      if (inp) inp.classList.add('field-error');
    });
  }

  var CHECKS = [
    ['business.name', function (c) { return !!(c.business.name || '').trim(); }],
    ['business.website', function (c) { return /^https?:\/\//i.test(c.business.website || ''); }],
    ['business.email', function (c) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.business.email || ''); }],
    ['grievance.name', function (c) { return !!(c.grievance.name || '').trim(); }],
    ['grievance.email', function (c) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.grievance.email || ''); }],
    ['data', function (c) { return Core.activeCategories(c).length > 0; }],
    ['purposes', function (c) { return Core.activePurposes(c).length > 0; }],
    ['retention', function (c) { return !!(c.retention.period || '').trim(); }],
    ['noticeUrl', function (c) { return !!(c.options.noticeUrl || '').trim(); }]
  ];

  function renderProgress() {
    var done = 0;
    CHECKS.forEach(function (ch) { if (ch[1](cfg)) done++; });
    var pct = Math.round((done / CHECKS.length) * 100);
    var bar = $('#prog'), txt = $('#progTxt');
    if (bar) bar.style.width = pct + '%';
    if (txt) txt.textContent = pct;
    var h1 = $('#hint1'), h2 = $('#hint2'), h3 = $('#hint3');
    if (h1) h1.textContent = (cfg.business.name || 'Naam') + ' · ' + (cfg.grievance.email ? '✓ contact' : 'grievance email baaki');
    if (h2) h2.textContent = Core.activeCategories(cfg).length + ' data · ' + Core.activePurposes(cfg).length + ' purposes';
    if (h3) h3.textContent = (cfg.processors || []).length + ' processors';
  }

  /* ---------- outputs ---------- */
  function renderSnippet() {
    var s = Core.buildSnippet(cfg);
    $('#snippetOut').textContent = s;
  }
  function renderNotice() {
    var html = Core.buildNoticeHtml(cfg);
    var f = $('#noticeFrame');
    if (f) f.srcdoc = html;
    $('#noticeFrame').dataset.notice = html;
  }
  function renderReport() {
    var r = Core.buildReadiness(cfg);
    $('#scoreNum').textContent = r.score + '%';
    $('#scoreBar').style.width = r.score + '%';
    $('#scoreLabel').textContent = r.score >= 90 ? 'Strong — publish karne layak' : (r.score >= 65 ? 'Theek hai — kuch gaps hain' : 'Adhoora — gaps fix karo');
    var box = $('#checkList');
    box.innerHTML = '';
    r.checks.forEach(function (c) {
      var row = document.createElement('div');
      row.className = 'check-item';
      var dot = document.createElement('span');
      dot.className = 'check-dot ' + c.status;
      dot.textContent = c.status === 'pass' ? '✓' : (c.status === 'fail' ? '!' : '–');
      var tx = document.createElement('div');
      var t = document.createElement('div'); t.textContent = c.label;
      tx.appendChild(t);
      if (c.status === 'fail' && c.fix) {
        var fx = document.createElement('div'); fx.className = 'fix'; fx.textContent = c.fix;
        tx.appendChild(fx);
      }
      row.appendChild(dot); row.appendChild(tx);
      box.appendChild(row);
    });
  }
  function readLogRecords() {
    var out = [];
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (!k || k.indexOf('sahmati:') !== 0) continue;
      if (k.indexOf('sahmati:studio') === 0) continue;
      try {
        var r = JSON.parse(localStorage.getItem(k));
        if (r && r.choices && r.ts) out.push(r);
      } catch (e) {}
    }
    return out.sort(function (a, b) { return (b.ts || '').localeCompare(a.ts || ''); });
  }
  function renderLog() {
    var t = $('#logTable');
    var recs = readLogRecords();
    if (!recs.length) {
      t.innerHTML = '<tbody><tr><td class="muted small" style="padding:12px 0">Abhi koi record nahi. Preview banner par "Accept all" ya "Necessary only" dabao — record yahan aa jayega.</td></tr></tbody>';
      return;
    }
    var head = '<thead><tr><th>Time</th><th>Site</th><th>Source</th><th>Analytics</th><th>Marketing</th><th>Preferences</th></tr></thead>';
    var rows = recs.map(function (r) {
      var c = r.choices || {};
      function m(v) { return v ? '<span class="badge badge-ok">yes</span>' : '<span class="badge">no</span>'; }
      return '<tr><td class="nowrap">' + Core.esc((r.ts || '').replace('T', ' ').slice(0, 19)) + '</td><td>' + Core.esc(r.site || '') + '</td><td>' + Core.esc(r.source || '') + '</td><td>' + m(c.analytics) + '</td><td>' + m(c.marketing) + '</td><td>' + m(c.functional) + '</td></tr>';
    }).join('');
    t.innerHTML = head + '<tbody>' + rows + '</tbody>';
  }
  function renderConfigJson() {
    var ta = $('#cfgJson');
    if (ta && document.activeElement !== ta) ta.value = JSON.stringify(cfg, null, 2);
  }

  /* ---------- refresh ---------- */
  function refresh() {
    var errs = Core.validateConfig(cfg);
    renderErrors(errs);
    renderProgress();
    renderSnippet();
    if (activeTab() === 'notice') renderNotice();
    if (activeTab() === 'report') renderReport();
    if (activeTab() === 'log') renderLog();
    renderConfigJson();
    pushPreview(false);
    // cross-border / children conditional blocks
    var cb = $('#cbFields'); if (cb) cb.classList.toggle('hide', !(cfg.crossBorder && cfg.crossBorder.transfers));
    var ch = $('#childFields'); if (ch) ch.classList.toggle('hide', !(cfg.children && cfg.children.dataOfChildren));
  }

  /* ---------- tabs ---------- */
  function activeTab() {
    var t = $('.tab[aria-selected="true"]');
    return t ? t.getAttribute('data-tab') : 'embed';
  }
  function bindTabs() {
    $$('.tab').forEach(function (t) {
      t.addEventListener('click', function () {
        $$('.tab').forEach(function (x) { x.setAttribute('aria-selected', 'false'); });
        t.setAttribute('aria-selected', 'true');
        var name = t.getAttribute('data-tab');
        $$('.tab-panel').forEach(function (p) { p.classList.toggle('hide', p.getAttribute('data-panel') !== name); });
        if (name === 'notice') renderNotice();
        if (name === 'report') renderReport();
        if (name === 'log') renderLog();
        if (name === 'config') renderConfigJson();
      });
    });
  }

  /* ---------- print ---------- */
  function printReport() {
    var r = Core.buildReadiness(cfg);
    var rows = r.checks.map(function (c) {
      var mark = c.status === 'pass' ? '✓' : (c.status === 'fail' ? '✗' : '–');
      return '<tr><td>' + mark + '</td><td>' + Core.esc(c.label) + (c.status === 'fail' && c.fix ? '<br><small>' + Core.esc(c.fix) + '</small>' : '') + '</td></tr>';
    }).join('');
    var html = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Sahmati Readiness Report — ' + Core.esc(cfg.business.name) + '</title>' +
      '<style>body{font:14px/1.55 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#0F172A;max-width:720px;margin:30px auto;padding:0 18px}h1{font-size:24px;margin:0 0 4px}h2{font-size:16px;margin:22px 0 6px}.muted{color:#64748B;font-size:12.5px}table{width:100%;border-collapse:collapse;margin-top:8px}td{border-bottom:1px solid #E2E8F0;padding:8px 6px;vertical-align:top}td:first-child{width:22px;font-weight:700}.score{font-size:44px;font-weight:800;margin:6px 0}</style></head><body>' +
      '<h1>Sahmati Readiness Report</h1><div class="muted">' + Core.esc(cfg.business.name) + ' · ' + Core.esc(cfg.business.website) + ' · ' + new Date().toISOString().slice(0, 10) + '</div>' +
      '<div class="score">' + r.score + '%</div><div class="muted">Self-assessment under DPDP Act 2023 & DPDP Rules 2025. Not a legal certification.</div>' +
      '<h2>Checklist</h2><table>' + rows + '</table>' +
      '<h2>Data collected</h2><p>' + Core.esc(Core.activeCategories(cfg).map(function (c) { return c.en; }).join(', ')) + '</p>' +
      '<h2>Purposes</h2><p>' + Core.esc(Core.activePurposes(cfg).map(function (p) { return p.en; }).join(', ')) + '</p>' +
      '<h2>Retention</h2><p>' + Core.esc(cfg.retention.period) + '</p>' +
      '<p class="muted" style="margin-top:26px">Generated by Sahmati Consent Studio. Template + self-check only — get a lawyer to review before you rely on it.</p></body></html>';
    var w = window.open('', '_blank');
    if (!w) { download('sahmati-readiness-report.html', html, 'text/html'); toast('Popup blocked — report download ho gayi'); return; }
    w.document.write(html); w.document.close();
    setTimeout(function () { try { w.focus(); w.print(); } catch (e) {} }, 250);
  }

  /* ---------- boot ---------- */
  function boot() {
    cfg = load();
    if (!cfg.processors) cfg.processors = [];
    buildChips(); buildPurposes(); buildProcessors(); bindStatic(); bindTabs();

    $('#copySnippet').addEventListener('click', function () { copy(Core.buildSnippet(cfg), 'Embed code copied'); });
    $('#copyNotice').addEventListener('click', function () { copy(Core.buildNoticeHtml(cfg), 'Notice HTML copied'); });
    $('#downloadNotice').addEventListener('click', function () {
      download('privacy-notice.html', Core.buildNoticeHtml(cfg), 'text/html;charset=utf-8');
    });
    $('#openNotice').addEventListener('click', function () {
      var html = Core.buildNoticeHtml(cfg);
      var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
    });
    $('#downloadCsv').addEventListener('click', function () {
      download('consent-log.csv', Core.recordsToCsv(readLogRecords()), 'text/csv;charset=utf-8');
    });
    $('#clearLog').addEventListener('click', function () {
      Object.keys(localStorage).forEach(function (k) {
        if (k.indexOf('sahmati:') === 0 && k.indexOf('sahmati:studio') !== 0 && k !== 'sahmati_theme') localStorage.removeItem(k);
      });
      renderLog(); toast('Local consent records clear ho gaye');
    });
    $('#addProc').addEventListener('click', function () {
      cfg.processors.push({ name: '', purpose: '', country: '' });
      save(); buildProcessors(); refresh();
    });
    $('#printReport').addEventListener('click', printReport);
    $('#resetPreview').addEventListener('click', function () {
      try { localStorage.removeItem('sahmati:preview'); } catch (e) {}
      pushPreview(true);
    });
    $('#downloadCfg').addEventListener('click', function () {
      download('sahmati-config.json', JSON.stringify(cfg, null, 2), 'application/json');
    });
    $('#importCfg').addEventListener('click', function () {
      try {
        var next = JSON.parse($('#cfgJson').value);
        if (!next || typeof next !== 'object') throw new Error('bad');
        cfg = Object.assign(Core.defaultConfig(), next);
        save(); buildChips(); buildPurposes(); buildProcessors(); bindStatic(); refresh();
        toast('Config import ho gaya');
      } catch (e) { toast('JSON galat hai — check karo'); }
    });
    $('#resetCfg').addEventListener('click', function () {
      cfg = Core.defaultConfig(); save();
      buildChips(); buildPurposes(); buildProcessors(); bindStatic(); refresh();
      toast('Demo data reset ho gaya');
    });

    // refresh log when the preview makes a choice (same-origin localStorage)
    window.addEventListener('storage', function () { if (activeTab() === 'log') renderLog(); });
    setInterval(function () { if (activeTab() === 'log') renderLog(); }, 1500);

    refresh();
    // Notice iframe needs to be rendered once even before the tab is opened (srcdoc is cheap)
    renderNotice();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
