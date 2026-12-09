(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header & Mobile-Menü ---------- */
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var body = document.body;
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 40 && !body.classList.contains('nav-open')); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  function closeNav() {
    body.classList.remove('nav-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Menü öffnen');
    onScroll();
  }
  toggle.addEventListener('click', function () {
    if (body.classList.contains('nav-open')) return closeNav();
    body.classList.add('nav-open');
    header.classList.remove('scrolled');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Menü schließen');
  });
  document.querySelectorAll('.nav a').forEach(function (a) { a.addEventListener('click', closeNav); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });

  /* ---------- Scroll-Einblendungen ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.14, rootMargin: '0px 0px -50px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else reveals.forEach(function (el) { el.classList.add('in'); });

  /* ---------- Zähler ---------- */
  function countUp(el) {
    var end = +el.dataset.count, plain = el.hasAttribute('data-plain');
    var start = plain ? end - 120 : 0, t0 = null, dur = 1800;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur), v = Math.round(start + (end - start) * (1 - Math.pow(1 - p, 4)));
      el.textContent = v;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && !reduce) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { countUp(en.target); co.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  }

  /* ---------- Fallende Blätter im Hero ---------- */
  var canvas = document.querySelector('.leaves');
  if (canvas && !reduce) {
    var ctx = canvas.getContext('2d'), leaves = [], W, H, dpr = Math.min(2, window.devicePixelRatio || 1), running = true;
    function size() {
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function leaf(init) {
      return {
        x: Math.random() * W, y: init ? Math.random() * H : -30 - Math.random() * 80,
        s: 7 + Math.random() * 9, vy: 0.35 + Math.random() * 0.55, sway: 0.6 + Math.random() * 1.2,
        ph: Math.random() * Math.PI * 2, rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.02,
        a: 0.35 + Math.random() * 0.45, hue: Math.random() < 0.7 ? '201,164,106' : '214,140,72'
      };
    }
    function drawLeaf(l) {
      ctx.save();
      ctx.translate(l.x, l.y); ctx.rotate(l.rot); ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(l.ph)));
      ctx.fillStyle = 'rgba(' + l.hue + ',' + l.a + ')';
      ctx.beginPath();
      ctx.moveTo(0, -l.s);
      ctx.quadraticCurveTo(l.s * 0.75, 0, 0, l.s);
      ctx.quadraticCurveTo(-l.s * 0.75, 0, 0, -l.s);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,240,210,' + l.a * 0.5 + ')'; ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.moveTo(0, -l.s * 0.9); ctx.lineTo(0, l.s * 0.9); ctx.stroke();
      ctx.restore();
    }
    function frame() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      leaves.forEach(function (l, i) {
        l.ph += 0.012; l.y += l.vy; l.x += Math.sin(l.ph) * l.sway * 0.6 + 0.15; l.rot += l.vr + Math.cos(l.ph) * 0.004;
        if (l.y > H + 30 || l.x > W + 40) leaves[i] = leaf(false);
        drawLeaf(l);
      });
      requestAnimationFrame(frame);
    }
    size();
    var n = W < 640 ? 12 : 22;
    for (var i = 0; i < n; i++) leaves.push(leaf(true));
    window.addEventListener('resize', size);
    new IntersectionObserver(function (e) {
      var vis = e[0].isIntersecting;
      if (vis && !running) { running = true; requestAnimationFrame(frame); } else if (!vis) running = false;
    }).observe(canvas);
    requestAnimationFrame(frame);
  }

  /* ---------- Unterlagen-Checkliste ---------- */
  var list = document.getElementById('checklist');
  if (list) {
    var boxes = list.querySelectorAll('input'), bar = document.getElementById('docs-bar'), cnt = document.getElementById('docs-count');
    function upd() {
      var n = [].filter.call(boxes, function (b) { return b.checked; }).length;
      bar.style.width = (n / boxes.length * 100) + '%';
      cnt.textContent = n === boxes.length ? 'Alles bereit – wir übernehmen den Rest.' : n + ' von ' + boxes.length + ' bereit';
    }
    boxes.forEach(function (b) { b.addEventListener('change', upd); });
  }

  /* ---------- Bestattungsformen (Tabs mit Auto-Wechsel) ---------- */
  var forms = document.getElementById('forms');
  if (forms) {
    var tabs = forms.querySelectorAll('[role=tab]'), panels = forms.querySelectorAll('.form-panel');
    var prog = forms.querySelector('.form-progress span'), cur = 0, timer = null, userPicked = false;
    function show(i, fromUser) {
      cur = i;
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; });
      panels.forEach(function (p, k) { p.classList.toggle('is-active', k === i); });
      if (fromUser) { userPicked = true; tabs[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' }); }
      restart();
    }
    function restart() {
      clearTimeout(timer);
      prog.classList.remove('run'); void prog.offsetWidth;
      if (userPicked || reduce) { prog.style.width = '0'; return; }
      prog.classList.add('run');
      timer = setTimeout(function () { show((cur + 1) % tabs.length); }, 7000);
    }
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { show(k, true); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); show((k + 1) % tabs.length, true); tabs[(k + 1) % tabs.length].focus(); }
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); var j = (k - 1 + tabs.length) % tabs.length; show(j, true); tabs[j].focus(); }
      });
    });
    // Auto-Wechsel erst starten, wenn der Bereich sichtbar ist
    new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) restart(); else { clearTimeout(timer); prog.classList.remove('run'); }
    }, { threshold: 0.4 }).observe(forms);
  }

  /* ---------- Zeitleiste füllt sich beim Scrollen ---------- */
  var tl = document.getElementById('timeline');
  var tlFill = tl && tl.querySelector('.timeline-line span');
  var par = document.querySelector('[data-parallax]');
  function scrollFx() {
    var vh = window.innerHeight;
    if (tlFill) {
      var r = tl.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (vh * 0.65 - r.top) / r.height));
      tlFill.style.height = (p * 100) + '%';
    }
    if (par && !reduce) {
      var rr = par.parentElement.getBoundingClientRect();
      if (rr.bottom > 0 && rr.top < vh) par.style.transform = 'translate3d(0,' + ((rr.top + rr.height / 2 - vh / 2) * -0.18).toFixed(1) + 'px,0)';
    }
  }
  window.addEventListener('scroll', function () { requestAnimationFrame(scrollFx); }, { passive: true });
  scrollFx();

  /* ---------- Lichtschein auf Karten ---------- */
  document.querySelectorAll('.card').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- Standorte & Karte ---------- */
  // Eigener Lageplan (SVG) – keine Verbindung zu Google; Karte und Liste markieren sich gegenseitig
  var locs = document.querySelectorAll('.loc'), pins = document.querySelectorAll('.pin'), cap = document.getElementById('map-caption');
  function selectLoc(i) {
    locs.forEach(function (l) { l.classList.toggle('is-active', +l.dataset.i === i); });
    pins.forEach(function (p) { p.classList.toggle('is-active', +p.dataset.i === i); });
    var l = document.querySelector('.loc[data-i="' + i + '"]');
    if (l && cap) {
      var name = l.querySelector('b').textContent.replace(/\s+/g, ' ').trim().replace(' Hauptbüro', ' · Hauptbüro');
      cap.innerHTML = '<b>' + name + '</b> – ' + l.querySelector('span').textContent.split(' · ')[0] + ' · ' + l.querySelector('.loc-person').textContent;
    }
  }
  locs.forEach(function (l) {
    l.addEventListener('click', function (e) { if (!e.target.closest('a')) selectLoc(+l.dataset.i); });
    l.addEventListener('mouseenter', function () { if (window.matchMedia('(hover:hover)').matches) selectLoc(+l.dataset.i); });
  });
  pins.forEach(function (p) {
    function go() {
      var i = +p.dataset.i; selectLoc(i);
      var l = document.querySelector('.loc[data-i="' + i + '"]');
      if (l && window.innerWidth < 1100) l.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    }
    p.addEventListener('click', go);
    p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  if (locs.length) selectLoc(0);

  /* ---------- Abschnitts-Navigation & aktiver Menüpunkt ---------- */
  var dots = document.querySelector('.section-dots');
  var secs = document.querySelectorAll('main section[data-label]');
  if ('IntersectionObserver' in window && secs.length) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.id;
        document.querySelectorAll('.section-dots a').forEach(function (a) { a.classList.toggle('is-current', a.dataset.for === id); });
        document.querySelectorAll('.nav ul a').forEach(function (a) { a.classList.toggle('is-current', a.getAttribute('href') === '#' + id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { so.observe(s); });
  }
  if (dots) {
    var heroEl = document.querySelector('.hero');
    var toggleDots = function () { dots.classList.toggle('show', window.scrollY > heroEl.offsetHeight * 0.7); };
    window.addEventListener('scroll', toggleDots, { passive: true }); toggleDots();
  }

  /* ---------- Kontaktformular (Demo – sendet nichts) ---------- */
  var form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll('[required]').forEach(function (f) {
        var bad = !f.value.trim(); f.classList.toggle('invalid', bad); if (bad) ok = false;
      });
      if (!ok) return;
      var data = { name: form.elements.name.value.trim(), tel: form.elements.tel.value.trim(), email: form.elements.email.value.trim(), thema: form.elements.thema.value, msg: form.elements.msg.value.trim() };
      showAiPreview(data);
      form.reset();
    });
  }

  /* ---------- KI-Antwort-Vorschau (Demo – simuliert, versendet nichts) ---------- */
  var dlg = document.getElementById('ai-preview');
  if (dlg) {
    dlg.querySelector('.ai-close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  }
  var runId = 0;
  function hhmm(d) { return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ' Uhr'; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, reduce ? 0 : ms); }); }
  function offerTable(rows) {
    var w = document.createElement('div'); w.className = 'ai-offer';
    var t = document.createElement('table');
    t.innerHTML = '<thead><tr><th>Leistung</th><th>Preis</th></tr></thead>';
    var tb = document.createElement('tbody');
    rows.forEach(function (r) {
      var tr = document.createElement('tr'), a = document.createElement('td'), b = document.createElement('td');
      a.textContent = r; b.innerHTML = '<span class="ai-price">laut Preisliste</span>';
      tr.appendChild(a); tr.appendChild(b); tb.appendChild(tr);
    });
    t.appendChild(tb); w.appendChild(t); return w;
  }
  function buildReply(d) {
    var first = 'Guten Tag ' + d.name + ',\n\nvielen Dank für Ihre Nachricht und Ihr Vertrauen.';
    var echo = d.msg ? '\nSie schrieben uns: „' + d.msg + '“\n' : '';
    var sign = '\nMit herzlichen Grüßen\nDaniel Vettrich\nBestattungshaus Wolf · Augustinerstraße 42 · 99084 Erfurt\nTelefon 0361 – 59 80 00';
    if (d.thema === 'Vorsorgegespräch') return {
      subject: 'Ihr Vorsorgegespräch beim Bestattungshaus Wolf – unser Angebot',
      parts: [first + echo,
        '\nEs ist ein wertvoller Schritt, die eigene Bestattung zu Lebzeiten zu regeln – Sie nehmen Ihren Angehörigen damit viel Verantwortung und Unsicherheit ab. Gern beraten wir Sie unverbindlich und in Ruhe an einem unserer sechs Standorte.\n\nFür eine erste Orientierung haben wir Ihnen die üblichen Bausteine einer Bestattungsvorsorge zusammengestellt:',
        offerTable(['Persönliches Vorsorgegespräch (unverbindlich)', 'Wahl der Bestattungsform – z. B. Erd-, Feuer- oder Baumbestattung', 'Gestaltung der Trauerfeier & Trauermusik', 'Übernahme aller Formalitäten im Ernstfall']),
        'Den genauen Betrag stellen wir Ihnen nach Ihren Wünschen persönlich zusammen. Wir rufen Sie unter ' + d.tel + ' an, um einen Termin zu vereinbaren – oder Sie melden sich direkt bei uns.\n' + sign]
    };
    if (d.thema === 'Rückruf erbeten') return {
      subject: 'Ihr Rückrufwunsch beim Bestattungshaus Wolf',
      parts: [first + echo,
        '\nWir haben Ihren Rückrufwunsch erhalten und melden uns persönlich unter ' + d.tel + ' bei Ihnen. Sollte es eilig sein – etwa in einem Trauerfall –, rufen Sie uns bitte direkt an: 0361 – 59 80 00.\n\nDamit Sie sich schon einen Überblick verschaffen können, finden Sie hier die Leistungen, bei denen wir Sie begleiten:',
        offerTable(['Beratung & Organisation der Bestattung', 'Überführung des Verstorbenen', 'Trauerfeier, Dekoration & Trauermusik', 'Formalitäten & Behördengänge']),
        sign]
    };
    return {
      subject: 'Ihre Anfrage beim Bestattungshaus Wolf – unser Angebot',
      parts: [first + echo,
        '\nGern beraten wir Sie persönlich – nicht anonym, sondern im Gespräch. Für eine erste Orientierung haben wir Ihnen die wichtigsten Leistungen zusammengestellt:',
        offerTable(['Beratung & Organisation der Bestattung', 'Überführung des Verstorbenen', 'Bestattungsform nach Ihren Wünschen', 'Trauerfeier, Dekoration & Trauermusik', 'Formalitäten & Behördengänge']),
        'Das genaue Angebot passen wir gemeinsam mit Ihnen an. Wir melden uns unter ' + d.tel + ' bei Ihnen.\n' + sign]
    };
  }
  async function typeInto(el, text, id) {
    if (reduce) { el.appendChild(document.createTextNode(text)); return; }
    var node = document.createTextNode(''); el.appendChild(node);
    for (var i = 0; i < text.length; i += 3) {
      if (id !== runId) return;
      node.data = text.slice(0, i + 3);
      await wait(12);
    }
    node.data = text;
  }
  async function showAiPreview(d) {
    if (!dlg) return;
    var id = ++runId, now = new Date(), later = new Date(now.getTime() + 3600e3);
    document.getElementById('ai-t0').textContent = hhmm(now);
    document.getElementById('ai-t1').textContent = 'bis ' + hhmm(later);
    document.getElementById('ai-t2').textContent = hhmm(later);
    var tl = dlg.querySelectorAll('.ai-timeline li');
    tl.forEach(function (li) { li.classList.remove('done'); });
    var reply = buildReply(d);
    document.getElementById('ai-to').textContent = d.name + ' <' + d.email + '>';
    document.getElementById('ai-subject').textContent = reply.subject;
    var body = document.getElementById('ai-body');
    body.innerHTML = '<span class="typing"><i></i><i></i><i></i> KI schreibt die Antwort …</span>';
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    tl[0].classList.add('done');
    await wait(1400); if (id !== runId) return;
    tl[1].classList.add('done');
    body.innerHTML = '';
    for (var k = 0; k < reply.parts.length; k++) {
      var p = reply.parts[k];
      if (typeof p === 'string') await typeInto(body, p, id); else { body.appendChild(p); await wait(500); }
      if (id !== runId) return;
    }
    var note = document.createElement('span'); note.className = 'ai-note';
    note.textContent = 'Diese Antwort wurde mit KI-Unterstützung erstellt.';
    body.appendChild(note);
    await wait(400); tl[2].classList.add('done');
    await wait(700); tl[3].classList.add('done');
  }
})();
