(function () {
  'use strict';
  var T = window.GC_T || function (x) { return x; };
  (window.GC_ready || function (f) { f(); })(function () {
  var HI = window.GC_LANG === 'hi';
  var d = document, root = d.documentElement;
  root.classList.add('js');

  /* Mobile menu */
  var btn = d.querySelector('.menu-btn'), menu = d.getElementById('mobile-nav'), header = d.querySelector('.site-header');
  function setMenu(open) {
    if (!btn || !menu) return;
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? T('Close menu') : T('Open menu'));
    menu.classList.toggle('open', open);
    if (open) menu.style.top = Math.max(header.getBoundingClientRect().bottom, 0) + 'px';
    d.body.style.overflow = open ? 'hidden' : '';
  }
  if (btn && menu) {
    btn.addEventListener('click', function () { setMenu(btn.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 900) setMenu(false); });
  }

  /* Header shadow */
  function onScroll() { if (header) header.classList.toggle('scrolled', window.scrollY > 8); }
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  /* Reveal on scroll */
  var els = d.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add('in'); }); }


  /* ===== Unique text effects ===== */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Wrap every word (and optionally every letter) of an element, keeping <em>, <br> etc.
  function split(el, letters) {
    var idx = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = d.createDocumentFragment();
          n.nodeValue.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(d.createTextNode(' ')); return; }
            var w = d.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
            if (letters) {
              Array.from(part).forEach(function (c) {
                var s = d.createElement('span'); s.className = 'ch'; s.textContent = c;
                s.style.setProperty('--i', idx++); w.appendChild(s);
              });
            } else {
              var wi = d.createElement('span'); wi.className = 'wi'; wi.textContent = part;
              wi.style.setProperty('--i', idx++); w.appendChild(wi);
            }
            frag.appendChild(w);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') { walk(n); }
      });
    })(el);
    return idx;
  }
  if (!reduce) {
    // 1. Main page title: letters flip up, then a gloss sweep runs over the highlighted word
    d.querySelectorAll('.hero h1, .page-hero h1').forEach(function (h) {
      h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
      var n = split(h, !HI);
      h.classList.add('tx-c');
      setTimeout(function () { h.classList.add('done'); }, n * 38 + 1200);
    });

    // 4. Tagline under logo
    var tag = d.querySelector('.brand-tag');
    if (tag && HI) { tag.classList.add('shine'); }
    else if (tag) {
      var txt = tag.textContent, k = 0, grp = d.createElement('span'); tag.textContent = ''; tag.appendChild(grp);
      var wrd = null;
      Array.from(txt).forEach(function (c) {
        var s = d.createElement('span'); s.className = 'tl' + (c === ' ' ? ' sp' : '');
        s.textContent = c === ' ' ? '\u00a0' : c; s.style.setProperty('--i', k++);
        if (c === ' ') { grp.appendChild(d.createTextNode(' ')); grp.appendChild(s); wrd = null; return; }
        if (!wrd) { wrd = d.createElement('span'); wrd.style.whiteSpace = 'nowrap'; grp.appendChild(wrd); }
        wrd.appendChild(s);
      });
      setTimeout(function () { tag.textContent = txt; tag.classList.add('shine'); }, k * 30 + 1200);
    }
    // 5. Hero rotating words (type + delete)
    var rot = d.querySelector('.rot');
    if (rot && HI) {
      var hw = rot.getAttribute('data-words').split('|'), hi = 0;
      rot.parentNode.setAttribute('aria-label', hw.join(', '));
      setInterval(function () {
        rot.classList.add('swap-out');
        setTimeout(function () { hi = (hi + 1) % hw.length; rot.textContent = hw[hi]; rot.classList.remove('swap-out'); }, 280);
      }, 2200);
    } else if (rot) {
      var words = rot.getAttribute('data-words').split('|'), wi = 0, ci = words[0].length, del = true;
      rot.parentNode.setAttribute('aria-label', T('Experts in') + ' ' + words.join(', '));
      rot.setAttribute('aria-hidden', 'true');
      setTimeout(function step() {
        var w = words[wi];
        if (del) { ci--; if (ci <= 0) { del = false; wi = (wi + 1) % words.length; } }
        else { ci++; if (ci >= words[wi].length) { del = true; rot.textContent = words[wi]; return setTimeout(step, 1700); } }
        rot.textContent = words[wi].slice(0, Math.max(ci, 0)) || '​';
        setTimeout(step, del ? 40 : 75);
      }, 2600);
    }
    // 6. Count-up numbers (5.0 rating)
    function countUp(el) {
      var end = parseFloat(el.textContent), dec = (el.textContent.split('.')[1] || '').length, t0 = null;
      (function f(ts) { if (!t0) t0 = ts; var p = Math.min((ts - t0) / 1400, 1), e = 1 - Math.pow(1 - p, 3);
        el.textContent = (end * e).toFixed(dec); if (p < 1) requestAnimationFrame(f); })(performance.now());
    }
    // 2. Section headings + card titles: words rise out of a mask on scroll
    var heads = d.querySelectorAll('.sec-head h2, .spot h2, .cta-band h2, .split h2, .s-card h3, .feat h3, .svc-h');
    heads.forEach(function (h) {
      h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
      split(h, false); h.classList.add('tx-w');
    });
    // 3. Small labels: scramble then decode into the real text
    var GLY = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#*+';
    function decode(el) {
      var final = el.textContent.replace(/\s+/g, ' ').trim(), len = final.length, frame = 0, total = 26;
      el.setAttribute('aria-label', final);
      var box = d.createElement('span'); box.setAttribute('aria-hidden', 'true');
      el.textContent = ''; el.appendChild(box);
      (function tick() {
        var out = '', reveal = Math.floor(len * frame / total);
        for (var i = 0; i < len; i++) {
          var c = final[i];
          if (i < reveal || c === ' ' || c === '·') out += c.replace(/&/g, '&amp;').replace(/</g, '&lt;');
          else out += '<span class="sc">' + GLY[Math.floor(Math.random() * GLY.length)] + '</span>';
        }
        box.innerHTML = out;
        if (frame++ < total) requestAnimationFrame(function () { setTimeout(tick, 28); });
        else { box.textContent = final; }
      })();
    }
    var labels = d.querySelectorAll('.eyebrow, .kicker, .spot .badge, .page-hero .eyebrow');
    labels.forEach(function (l) { if (!HI) l.classList.add('tx-d'); });
    if ('IntersectionObserver' in window) {
      var tio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          tio.unobserve(e.target);
          if (e.target.classList.contains('tx-w')) e.target.classList.add('in'); else if (!HI) decode(e.target);
        });
      }, { threshold: 0.3 });
      heads.forEach(function (h) { tio.observe(h); });
      labels.forEach(function (l) { tio.observe(l); });
      var cio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { cio.unobserve(e.target); countUp(e.target); } }); }, { threshold: 0.6 });
      d.querySelectorAll('.rating-chip .big').forEach(function (n) { cio.observe(n); });
    } else { heads.forEach(function (h) { h.classList.add('in'); }); }
  }

  /* Year */
  var y = d.getElementById('year'); if (y) y.textContent = new Date().getFullYear();

  /* Enquiry form -> WhatsApp */
  var form = d.getElementById('enquiry-form');
  if (form) {
    var NUMBER = form.getAttribute('data-wa');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll('[required]').forEach(function (inp) {
        var f = inp.closest('.field'), v = inp.value.trim();
        var bad = !v || (inp.name === 'phone' && v.replace(/\D/g, '').length < 10);
        f.classList.toggle('bad', bad);
        if (bad) ok = false;
      });
      if (!ok) { var first = form.querySelector('.bad input, .bad select'); if (first) first.focus(); return; }
      var g = function (n) { return (form.elements[n].value || '').trim(); };
      var lines = [
        'Hello Glossy Carz, I want to enquire about a service.',
        '',
        'Name: ' + g('name'),
        'Phone: ' + g('phone'),
        'Car: ' + (g('car') || '-'),
        'Service: ' + g('service'),
        'Message: ' + (g('message') || '-')
      ];
      window.open('https://wa.me/' + NUMBER + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    });
    var svc = new URLSearchParams(location.search).get('service');
    if (svc && form.elements.service) {
      Array.prototype.forEach.call(form.elements.service.options, function (o) { if (o.value === svc) o.selected = true; });
    }
  }
  });
})();
