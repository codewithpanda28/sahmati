/*!
 * Sahmati — India's DPDP consent widget
 * v1.0.0 · MIT · zero dependencies · zero network calls by default
 *
 * Usage:
 *   <script src="sahmati.js"
 *     data-site="Sharma Traders"
 *     data-notice-url="/privacy"
 *     data-grievance-email="privacy@sharmatraders.in"
 *     data-purposes="analytics,marketing"
 *     data-lang="en"           ></script>
 *        (or set window.SAHMATI_CONFIG = {...} before loading)
 *
 * Gate a script until the user consents:
 *   <script type="text/sahmati" data-purpose="analytics" src="analytics.js"></script>
 *
 * JS API:
 *   Sahmati.getConsent()      -> { id, ts, v, choices } | null
 *   Sahmati.setConsent(obj)   -> saves + applies
 *   Sahmati.openSettings()    -> re-open the banner
 *   Sahmati.reset()           -> forget the choice (asks again)
 *   Sahmati.onChange(fn)      -> subscribe to changes
 * Event: document dispatches "sahmati:change" (detail = record)
 */
(function () {
  'use strict';
  if (window.Sahmati && window.Sahmati.__sahmati) return;

  var VERSION = '1.0.0';
  var STORAGE_PREFIX = 'sahmati:';
  var scriptEl = document.currentScript;

  /* ---------- i18n ---------- */
  var STR = {
    en: {
      title: 'We respect your privacy',
      body: 'We use cookies and similar tech to run this site and, with your permission, to understand usage and show relevant offers. You can say no to everything except what the site strictly needs.',
      acceptAll: 'Accept all',
      necessaryOnly: 'Necessary only',
      customise: 'Choose',
      save: 'Save my choices',
      back: 'Back',
      necessary: 'Necessary',
      necessaryDesc: 'Required for login, forms, security and payments. Always on.',
      alwaysOn: 'Always on',
      notice: 'Privacy Notice',
      grievance: 'Grievance officer',
      settings: 'Privacy settings',
      saved: 'Your choice is saved',
      close: 'Close',
      purposes: {
        analytics: ['Analytics', 'Helps us see which pages are used, so we can improve them.'],
        marketing: ['Marketing', 'Lets us show offers that may interest you and measure ads.'],
        functional: ['Preferences', 'Remembers your language, theme and other choices.']
      }
    },
    hi: {
      title: 'हम आपकी प्राइवेसी की इज़्ज़त करते हैं',
      body: 'हम साइट चलाने के लिए कुकीज़ इस्तेमाल करते हैं और आपकी मंज़ूरी से ही यूसेज समझते हैं या ऑफर दिखाते हैं। ज़रूरी चीज़ों के अलावा बाकी सबको आप मना कर सकते हैं।',
      acceptAll: 'सब मंज़ूर करें',
      necessaryOnly: 'सिर्फ़ ज़रूरी',
      customise: 'खुद चुनें',
      save: 'मेरी पसंद सेव करें',
      back: 'वापस',
      necessary: 'ज़रूरी',
      necessaryDesc: 'लॉगिन, फ़ॉर्म, सुरक्षा और पेमेंट के लिए ज़रूरी। हमेशा ऑन।',
      alwaysOn: 'हमेशा ऑन',
      notice: 'प्राइवेसी नोटिस',
      grievance: 'शिकायत अधिकारी',
      settings: 'प्राइवेसी सेटिंग्स',
      saved: 'आपकी पसंद सेव हो गई',
      close: 'बंद करें',
      purposes: {
        analytics: ['एनालिटिक्स', 'कौन सा पेज कितना इस्तेमाल हो रहा है, यह समझने में मदद करता है।'],
        marketing: ['मार्केटिंग', 'आपकी पसंद के ऑफर दिखाने और ऐड्स नापने के लिए।'],
        functional: ['प्राफ़रेंस', 'आपकी भाषा, थीम और बाकी चॉइस याद रखता है।']
      }
    }
  };

  /* ---------- config ---------- */
  function defaults() {
    return {
      site: '',
      noticeUrl: '',
      grievanceEmail: '',
      grievanceName: '',
      lang: 'en',
      theme: 'light',
      position: 'bottom',
      version: 1,
      expiryDays: 180,
      purposes: { analytics: true, marketing: true, functional: false },
      logUrl: '',
      customPurposes: null /* { key: { label, desc } } overrides */
    };
  }

  function parseAttrs(el) {
    var c = {};
    if (!el) return c;
    function a(n) { return el.getAttribute('data-' + n); }
    if (a('site')) c.site = a('site');
    if (a('notice-url')) c.noticeUrl = a('notice-url');
    if (a('grievance-email')) c.grievanceEmail = a('grievance-email');
    if (a('grievance-name')) c.grievanceName = a('grievance-name');
    if (a('lang')) c.lang = a('lang') === 'hi' ? 'hi' : 'en';
    if (a('theme')) c.theme = a('theme') === 'dark' ? 'dark' : 'light';
    if (a('position')) c.position = a('position') === 'center' ? 'center' : 'bottom';
    if (a('version')) c.version = parseInt(a('version'), 10) || 1;
    if (a('expiry-days')) c.expiryDays = parseInt(a('expiry-days'), 10) || 180;
    if (a('log-url')) c.logUrl = a('log-url');
    if (a('purposes')) {
      var list = a('purposes').split(',').map(function (s) { return s.trim().toLowerCase(); }).filter(Boolean);
      var p = { analytics: false, marketing: false, functional: false };
      list.forEach(function (k) { p[k] = true; });
      c.purposes = p;
    }
    return c;
  }

  function merge(base, over) {
    var k;
    if (over) for (k in over) if (Object.prototype.hasOwnProperty.call(over, k) && over[k] !== undefined) {
      if (k === 'purposes' && over.purposes) {
        base.purposes = Object.assign({}, base.purposes, over.purposes);
      } else {
        base[k] = over[k];
      }
    }
    return base;
  }

  var CFG = merge(merge(defaults(), parseAttrs(scriptEl)), window.SAHMATI_CONFIG || {});
  if (typeof CFG.lang !== 'string' || !STR[CFG.lang]) CFG.lang = 'en';
  var T = STR[CFG.lang];
  var KEY = STORAGE_PREFIX + (CFG.site || location.hostname || 'site');

  /* ---------- storage ---------- */
  function safeGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function safeSet(key, val) {
    try { window.localStorage.setItem(key, val); return true; } catch (e) { return false; }
  }

  function readRecord() {
    var raw = safeGet(KEY);
    if (!raw) return null;
    try {
      var rec = JSON.parse(raw);
      if (!rec || typeof rec !== 'object' || !rec.choices) return null;
      if (rec.v !== CFG.version) return null; // purposes changed -> ask again
      if (rec.ts) {
        var age = Date.now() - new Date(rec.ts).getTime();
        if (age > CFG.expiryDays * 86400000) return null; // expired -> ask again
      }
      return rec;
    } catch (e) { return null; }
  }

  function uuid() {
    if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID();
    return 'sm-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  /* ---------- state ---------- */
  var record = readRecord();
  var listeners = [];
  var pending = null; // choices being edited in the "choose" panel

  function allowedPurpose(p) {
    if (p === 'necessary' || !p) return true;
    if (!CFG.purposes[p]) return true; // purpose not enabled for this site -> gated scripts still load? no: treat unknown as not allowed unless necessary
    return !!(record && record.choices && record.choices[p]);
  }

  /* A purpose that the site did not declare is treated as "not requested" and never loaded. */
  function gatedAllowed(p) {
    if (!p || p === 'necessary') return true;
    if (!CFG.purposes[p]) return false;
    return !!(record && record.choices && record.choices[p]);
  }

  /* ---------- gated scripts ---------- */
  function loadGated() {
    var nodes = document.querySelectorAll('script[type="text/sahmati"]');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.getAttribute('data-sahmati-loaded') === '1') continue;
      var p = (n.getAttribute('data-purpose') || 'necessary').toLowerCase();
      if (!gatedAllowed(p)) continue;
      var s = document.createElement('script');
      for (var j = 0; j < n.attributes.length; j++) {
        var at = n.attributes[j];
        if (at.name === 'type' || at.name === 'data-purpose' || at.name === 'data-sahmati-loaded') continue;
        s.setAttribute(at.name, at.value);
      }
      if (!n.getAttribute('src')) s.textContent = n.textContent;
      n.setAttribute('data-sahmati-loaded', '1');
      (document.head || document.body).appendChild(s);
    }
  }

  /* ---------- log ---------- */
  function pushLog(rec) {
    if (!CFG.logUrl) return;
    try {
      var body = JSON.stringify(rec);
      if (navigator.sendBeacon) {
        navigator.sendBeacon(CFG.logUrl, new Blob([body], { type: 'application/json' }));
      } else {
        fetch(CFG.logUrl, { method: 'POST', body: body, headers: { 'Content-Type': 'application/json' }, keepalive: true });
      }
    } catch (e) { /* logging must never break the page */ }
  }

  /* ---------- API ---------- */
  function getConsent() {
    return record ? JSON.parse(JSON.stringify(record)) : null;
  }

  function setConsent(choices, meta) {
    var clean = {};
    Object.keys(CFG.purposes).forEach(function (k) {
      if (CFG.purposes[k]) clean[k] = !!(choices && choices[k]);
    });
    record = {
      id: record && record.id ? record.id : uuid(),
      ts: new Date().toISOString(),
      v: CFG.version,
      site: CFG.site || location.hostname,
      choices: clean,
      necessary: true,
      source: (meta && meta.source) || 'banner'
    };
    safeSet(KEY, JSON.stringify(record));
    pushLog(record);
    loadGated();
    dispatch();
    return getConsent();
  }

  function resetConsent() {
    record = null;
    try { window.localStorage.removeItem(KEY); } catch (e) {}
    dispatch();
  }

  function dispatch() {
    var detail = getConsent();
    var ev;
    try { ev = new CustomEvent('sahmati:change', { detail: detail }); } catch (e) {
      ev = document.createEvent('CustomEvent'); ev.initCustomEvent('sahmati:change', false, false, detail);
    }
    document.dispatchEvent(ev);
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](detail); } catch (e) {}
    }
  }

  function onChange(fn) { if (typeof fn === 'function') listeners.push(fn); }

  /* ---------- styles ---------- */
  var CSS = '' +
    '.sm-root{position:fixed;z-index:2147483000;inset:0;display:none;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,"Noto Sans Devanagari",sans-serif;font-size:14px;line-height:1.5;color-scheme:light}' +
    '.sm-root.sm-on{display:block}' +
    '.sm-scrim{position:absolute;inset:0;background:rgba(15,23,42,.42)}' +
    '.sm-card{position:absolute;left:16px;right:16px;bottom:16px;margin:0 auto;max-width:560px;background:#ffffff;color:#0F172A;border:1px solid #E2E8F0;border-radius:14px;box-shadow:0 18px 48px rgba(15,23,42,.18);padding:18px 18px 14px;box-sizing:border-box;max-height:calc(100vh - 32px);overflow:auto;outline:none}' +
    '.sm-root.sm-center .sm-card{bottom:auto;top:50%;transform:translateY(-50%)}' +
    '.sm-root.sm-dark .sm-card{background:#0B1220;color:#E2E8F0;border-color:#1E293B}' +
    '.sm-root.sm-dark .sm-body{color:#CBD5E1}' +
    '.sm-head{display:flex;align-items:flex-start;gap:10px;margin-bottom:8px}' +
    '.sm-title{margin:0;font-size:16px;font-weight:700;letter-spacing:-.01em;flex:1}' +
    '.sm-x{background:transparent;border:0;color:inherit;opacity:.55;cursor:pointer;font-size:20px;line-height:1;padding:2px 6px;border-radius:6px}' +
    '.sm-x:hover{opacity:1}' +
    '.sm-body{margin:0 0 12px;color:#334155;font-size:13.5px}' +
    '.sm-actions{display:flex;gap:8px;flex-wrap:wrap}' +
    '.sm-btn{flex:1 1 140px;min-height:42px;padding:10px 14px;border-radius:10px;font:inherit;font-weight:600;font-size:13.5px;cursor:pointer;border:1px solid #CBD5E1;background:#ffffff;color:#0F172A;text-align:center}' +
    '.sm-root.sm-dark .sm-btn{background:#111A2C;color:#E2E8F0;border-color:#334155}' +
    '.sm-btn:hover{border-color:#64748B}' +
    '.sm-btn:focus-visible,.sm-x:focus-visible,.sm-more:focus-visible,.sm-link:focus-visible{outline:2px solid #0F766E;outline-offset:2px}' +
    '.sm-btn--save{background:#0F766E;border-color:#0F766E;color:#ffffff}' +
    '.sm-root.sm-dark .sm-btn--save{background:#14B8A6;border-color:#14B8A6;color:#04211F}' +
    '.sm-links{display:flex;gap:14px;flex-wrap:wrap;margin-top:12px;font-size:12.5px}' +
    '.sm-link{color:#0F766E;text-decoration:underline;text-underline-offset:2px;background:none;border:0;padding:0;font:inherit;cursor:pointer}' +
    '.sm-root.sm-dark .sm-link{color:#5EEAD4}' +
    '.sm-griev{color:#64748B;font-size:12px}' +
    '.sm-root.sm-dark .sm-griev{color:#94A3B8}' +
    '.sm-more{margin-left:auto;background:none;border:0;padding:0;font:inherit;color:#0F766E;text-decoration:underline;cursor:pointer;font-size:12.5px}' +
    '.sm-root.sm-dark .sm-more{color:#5EEAD4}' +
    '.sm-list{margin:4px 0 12px;padding:0;list-style:none;border-top:1px solid #E2E8F0}' +
    '.sm-root.sm-dark .sm-list{border-color:#1E293B}' +
    '.sm-item{display:flex;gap:12px;align-items:flex-start;padding:11px 0;border-bottom:1px solid #E2E8F0}' +
    '.sm-root.sm-dark .sm-item{border-color:#1E293B}' +
    '.sm-item-t{font-weight:600;font-size:13.5px;margin:0 0 2px}' +
    '.sm-item-d{margin:0;font-size:12.5px;color:#475569}' +
    '.sm-root.sm-dark .sm-item-d{color:#94A3B8}' +
    '.sm-sw{position:relative;flex:0 0 auto;width:42px;height:24px;border-radius:999px;background:#CBD5E1;border:0;cursor:pointer;margin-top:2px;transition:background .15s;padding:0}' +
    '.sm-sw[aria-checked="true"]{background:#0F766E}' +
    '.sm-root.sm-dark .sm-sw[aria-checked="true"]{background:#14B8A6}' +
    '.sm-sw:disabled{opacity:.55;cursor:not-allowed}' +
    '.sm-sw span{position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:transform .15s}' +
    '.sm-sw[aria-checked="true"] span{transform:translateX(18px)}' +
    '.sm-badge{font-size:11.5px;font-weight:600;color:#64748B;white-space:nowrap;margin-top:4px}' +
    '.sm-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#0F172A;color:#fff;padding:8px 14px;border-radius:999px;font-size:12.5px;z-index:2147483001;opacity:0;transition:opacity .2s;pointer-events:none}' +
    '.sm-toast.sm-show{opacity:1}' +
    '@media (max-width:520px){.sm-card{left:10px;right:10px;bottom:10px;padding:16px 14px 12px}.sm-btn{flex:1 1 100%}}' +
    '@media (prefers-reduced-motion:reduce){.sm-sw,.sm-sw span,.sm-toast{transition:none}}';

  function injectCss() {
    if (document.getElementById('sahmati-css')) return;
    var st = document.createElement('style');
    st.id = 'sahmati-css';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------- dom helpers ---------- */
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'text') el.textContent = attrs[k];
      else if (k === 'html') el.innerHTML = attrs[k];
      else if (k.indexOf('on') === 0) el.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== null && attrs[k] !== false) el.setAttribute(k, attrs[k]);
    });
    if (kids) kids.forEach(function (c) { if (c) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return el;
  }

  var root, card, toastEl, lastFocus = null, view = 'main';

  function purposeKeys() {
    return Object.keys(CFG.purposes).filter(function (k) { return !!CFG.purposes[k]; });
  }
  function purposeInfo(k) {
    var custom = CFG.customPurposes && CFG.customPurposes[k];
    if (custom) return [custom.label || k, custom.desc || ''];
    return (T.purposes[k] || [k, '']);
  }

  function toast(msg) {
    if (!toastEl) {
      toastEl = h('div', { class: 'sm-toast', role: 'status', 'aria-live': 'polite' });
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('sm-show');
    setTimeout(function () { toastEl.classList.remove('sm-show'); }, 1800);
  }

  function close() {
    root.classList.remove('sm-on');
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
    lastFocus = null;
  }

  function currentChoices() {
    if (pending) return pending;
    if (record && record.choices) return Object.assign({}, record.choices);
    var c = {};
    purposeKeys().forEach(function (k) { c[k] = false; });
    return c;
  }

  function render() {
    card.innerHTML = '';
    if (view === 'main') renderMain();
    else renderDetails();
  }

  function noticeLink() {
    if (!CFG.noticeUrl) return null;
    return h('a', { class: 'sm-link', href: CFG.noticeUrl, target: '_blank', rel: 'noopener', text: T.notice });
  }

  function renderMain() {
    card.appendChild(h('div', { class: 'sm-head' }, [
      h('h2', { class: 'sm-title', id: 'sm-title', text: T.title }),
      h('button', { class: 'sm-x', type: 'button', 'aria-label': T.close, onclick: function () { chooseNecessaryOnly(); }, text: '\u00d7' })
    ]));
    card.appendChild(h('p', { class: 'sm-body', text: T.body }));
    card.appendChild(h('div', { class: 'sm-actions' }, [
      h('button', { class: 'sm-btn', type: 'button', 'data-sm': 'accept', onclick: function () { acceptAll(); }, text: T.acceptAll }),
      h('button', { class: 'sm-btn', type: 'button', 'data-sm': 'necessary', onclick: function () { chooseNecessaryOnly(); }, text: T.necessaryOnly })
    ]));
    var links = h('div', { class: 'sm-links' });
    var nl = noticeLink(); if (nl) links.appendChild(nl);
    links.appendChild(h('button', { class: 'sm-more', type: 'button', onclick: function () { pending = currentChoices(); view = 'details'; render(); focusFirst(); }, text: T.customise }));
    if (CFG.grievanceEmail) links.appendChild(h('span', { class: 'sm-griev', text: T.grievance + ': ' + CFG.grievanceEmail }));
    card.appendChild(links);
  }

  function renderDetails() {
    card.appendChild(h('div', { class: 'sm-head' }, [
      h('h2', { class: 'sm-title', id: 'sm-title', text: T.title })
    ]));
    var list = h('ul', { class: 'sm-list' });
    // necessary row
    list.appendChild(h('li', { class: 'sm-item' }, [
      h('div', { style: 'flex:1' }, [
        h('p', { class: 'sm-item-t', text: T.necessary }),
        h('p', { class: 'sm-item-d', text: T.necessaryDesc })
      ]),
      h('span', { class: 'sm-badge', text: T.alwaysOn })
    ]));
    purposeKeys().forEach(function (k) {
      var info = purposeInfo(k);
      var sw = h('button', {
        class: 'sm-sw', type: 'button', role: 'switch',
        'aria-checked': pending[k] ? 'true' : 'false',
        'aria-label': info[0],
        onclick: function (e) {
          pending[k] = !pending[k];
          e.currentTarget.setAttribute('aria-checked', pending[k] ? 'true' : 'false');
        }
      }, [h('span')]);
      list.appendChild(h('li', { class: 'sm-item' }, [
        h('div', { style: 'flex:1' }, [
          h('p', { class: 'sm-item-t', text: info[0] }),
          h('p', { class: 'sm-item-d', text: info[1] })
        ]),
        sw
      ]));
    });
    card.appendChild(list);
    card.appendChild(h('div', { class: 'sm-actions' }, [
      h('button', { class: 'sm-btn', type: 'button', onclick: function () { view = 'main'; render(); focusFirst(); }, text: T.back }),
      h('button', { class: 'sm-btn sm-btn--save', type: 'button', 'data-sm': 'save', onclick: function () { saveChoices(pending, 'save'); }, text: T.save })
    ]));
    var links = h('div', { class: 'sm-links' });
    var nl = noticeLink(); if (nl) links.appendChild(nl);
    if (CFG.grievanceEmail) links.appendChild(h('span', { class: 'sm-griev', text: T.grievance + ': ' + CFG.grievanceEmail }));
    card.appendChild(links);
  }

  function focusFirst() {
    var el = card.querySelector('[data-sm="accept"], [data-sm="save"]');
    (el || card).focus();
  }

  /* ---------- actions ---------- */
  function acceptAll() {
    var c = {};
    purposeKeys().forEach(function (k) { c[k] = true; });
    saveChoices(c, 'accept-all');
  }
  function chooseNecessaryOnly() {
    var c = {};
    purposeKeys().forEach(function (k) { c[k] = false; });
    saveChoices(c, 'necessary-only');
  }
  function saveChoices(choices, source) {
    pending = null;
    setConsent(choices, { source: source });
    close();
    toast(T.saved);
  }

  var lastGrievanceFocus = null;

  function openSettings() {
    if (!root) build();
    lastFocus = document.activeElement;
    pending = currentChoices();
    view = 'details';
    render();
    root.classList.add('sm-on');
    focusFirst();
  }

  function build() {
    injectCss();
    root = h('div', { class: 'sm-root' + (CFG.theme === 'dark' ? ' sm-dark' : '') + (CFG.position === 'center' ? ' sm-center' : '') });
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-labelledby', 'sm-title');
    var scrim = h('div', { class: 'sm-scrim', onclick: function () { if (record) close(); else chooseNecessaryOnly(); } });
    card = h('div', { class: 'sm-card', tabindex: '-1' });
    root.appendChild(scrim);
    root.appendChild(card);
    document.body.appendChild(root);

    root.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (record) close(); else chooseNecessaryOnly();
        return;
      }
      if (e.key !== 'Tab') return;
      var f = card.querySelectorAll('button, a[href]');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  function boot() {
    // ensure styles + gated load even if the banner is not shown
    injectCss();
    loadGated();
    var existing = readRecord();
    if (!existing) {
      build();
      pending = null;
      view = 'main';
      render();
      root.classList.add('sm-on');
      focusFirst();
    }
  }

  window.Sahmati = {
    __sahmati: true,
    version: VERSION,
    config: CFG,
    getConsent: getConsent,
    setConsent: function (choices) { return setConsent(choices, { source: 'api' }); },
    openSettings: openSettings,
    reset: resetConsent,
    onChange: onChange,
    allowed: function (p) { return gatedAllowed(p); },
    strings: STR
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
