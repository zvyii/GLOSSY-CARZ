/* Glossy Carz: English / Hindi switch.
   The pages are written in English. When Hindi is chosen, js/i18n-hi.js (a dictionary of
   English text -> Hindi) is loaded and every matching text, label and attribute is replaced
   before the page animations start. The choice is remembered in the browser. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, KEY = 'gc-lang', lang = 'en';
  try {
    var q = new URLSearchParams(location.search).get('lang');
    if (q === 'hi' || q === 'en') { lang = q; localStorage.setItem(KEY, q); }
    else lang = localStorage.getItem(KEY) === 'hi' ? 'hi' : 'en';
  } catch (e) {}
  window.GC_LANG = lang;
  root.lang = lang;
  root.classList.toggle('lang-hi', lang === 'hi');

  var cbs = [], ready = false;
  window.GC_ready = function (f) { if (ready) f(); else cbs.push(f); };
  window.GC_T = function (s) { var h = window.GC_HI; return (lang === 'hi' && h && h[s]) || s; };
  function go() { ready = true; cbs.splice(0).forEach(function (f) { f(); }); }

  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }

  function translate() {
    var H = window.GC_HI; if (!H) return;
    var w = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(p.nodeName)) return NodeFilter.FILTER_REJECT;
        return /\S/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var nodes = [], n;
    while ((n = w.nextNode())) nodes.push(n);
    nodes.forEach(function (t) {
      var m = t.nodeValue.match(/^(\s*)([\s\S]*?)(\s*)$/), k = norm(m[2]);
      if (H[k]) t.nodeValue = m[1] + H[k] + m[3];
    });
    d.querySelectorAll('[alt],[aria-label],[placeholder],[title],[data-words]').forEach(function (el) {
      ['alt', 'aria-label', 'placeholder', 'title', 'data-words'].forEach(function (a) {
        var v = el.getAttribute(a); if (v && H[norm(v)]) el.setAttribute(a, H[norm(v)]);
      });
    });
    var tt = norm(d.title); if (H[tt]) d.title = H[tt];
    d.querySelectorAll('meta[name="description"],meta[property="og:title"],meta[property="og:description"]').forEach(function (m) {
      var v = m.getAttribute('content'); if (v && H[norm(v)]) m.setAttribute('content', H[norm(v)]);
    });
  }

  function buttons() {
    d.querySelectorAll('.lang-sw button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang));
      b.addEventListener('click', function () {
        var to = b.getAttribute('data-lang'); if (to === lang) return;
        try { localStorage.setItem(KEY, to); } catch (e) {}
        var u = new URL(location.href);
        if (u.searchParams.has('lang')) { u.searchParams.delete('lang'); history.replaceState(null, '', u.toString()); }
        location.reload();
      });
    });
  }

  buttons();
  if (lang === 'hi') {
    var s = d.createElement('script');
    s.src = 'js/i18n-hi.js';
    s.onload = function () { translate(); go(); };
    s.onerror = go;           // if the dictionary cannot load, the page simply stays in English
    d.head.appendChild(s);
  } else go();
})();
