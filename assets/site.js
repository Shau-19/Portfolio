/* Shared page behaviour: nav, menu, scroll effects, reveal, experience toggle, carousel. */
(() => {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

  /* Big headings: shrink until the longest word fits, so words never break mid-way */
  const fits = $$('.feature h3, .job h3, .case-hero h1, .next b, .post h2');
  const fit = () => fits.forEach(el => {
    el.style.fontSize = '';
    if (!el.offsetParent) return; // hidden (inactive internship tab)
    const w = el.clientWidth, sw = el.scrollWidth;
    if (sw > w + 1) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * (w / sw) * 0.97).toFixed(1) + 'px';
  });
  fit();
  addEventListener('resize', fit);
  document.fonts && document.fonts.ready.then(fit);

  /* Rotating words (hero roles, statement headline): blur out, swap, blur back in */
  const ROT = {
    hero: { lines: ['AI Engineer', 'Forward Deployed Engineer', 'Data Scientist'], colors: ['var(--sun)', 'var(--mint)', 'var(--lavender)'] }
  };
  if (!reduceMotion) $$('.rot').forEach((box, n) => {
    const rot = box.querySelector('i'); if (!rot) return;
    const cfg = box.dataset.lines
      ? { lines: box.dataset.lines.split('|'), colors: (box.dataset.colors || '').split('|') }
      : ROT.hero;
    let k = 0;
    setTimeout(() => setInterval(() => {
      if (document.hidden) return;
      rot.classList.add('out');
      setTimeout(() => { k = (k + 1) % cfg.lines.length; rot.textContent = cfg.lines[k]; if (cfg.colors[k]) box.style.setProperty('--rc', cfg.colors[k]); rot.classList.remove('out'); }, 400);
    }, 2800), n * 1400);
  });

  /* Rocket: a scroll-progress track down the right edge. The rocket descends toward a planet
     as you read, eased so it glides; the flame grows with scroll speed. */
  const rocket = $('.hero .rocket');
  if (rocket) {
    const fl = document.createElement('div');
    fl.className = 'flight'; fl.setAttribute('aria-hidden', 'true');
    fl.innerHTML = `<i class="track"></i><i class="fill"></i><i class="planet"></i>
      <div class="landing">
        <a class="bubble" href="mailto:jainshaurya19@gmail.com" tabindex="-1"><b>Landed on Planet Shaurya</b><span>Population: 1 · Say hi ↗</span></a>
        <svg class="astro" viewBox="0 0 80 100" aria-hidden="true">
          <path d="M14 34 V96" stroke="#000" stroke-width="2.5"/><path d="M14 34 L36 41 L14 48 Z" fill="#fb4903" stroke="#000" stroke-width="2" stroke-linejoin="round"/>
          <rect x="20" y="40" width="40" height="32" rx="8" fill="#cfd8e3" stroke="#000" stroke-width="2"/>
          <rect x="27" y="70" width="11" height="20" rx="5" fill="#fff" stroke="#000" stroke-width="2"/><rect x="42" y="70" width="11" height="20" rx="5" fill="#fff" stroke="#000" stroke-width="2"/>
          <rect x="25" y="86" width="14" height="8" rx="3" fill="#5c4ade" stroke="#000" stroke-width="2"/><rect x="41" y="86" width="14" height="8" rx="3" fill="#5c4ade" stroke="#000" stroke-width="2"/>
          <rect x="24" y="42" width="32" height="34" rx="10" fill="#fff" stroke="#000" stroke-width="2"/>
          <rect x="33" y="52" width="14" height="9" rx="2" fill="#ffd731" stroke="#000" stroke-width="1.5"/>
          <rect x="12" y="46" width="12" height="22" rx="6" fill="#fff" stroke="#000" stroke-width="2"/>
          <g class="wave"><rect x="55" y="24" width="12" height="26" rx="6" fill="#fff" stroke="#000" stroke-width="2"/></g>
          <circle cx="40" cy="28" r="18" fill="#fff" stroke="#000" stroke-width="2"/>
          <rect x="27" y="19" width="26" height="17" rx="8.5" fill="#5c4ade" stroke="#000" stroke-width="2"/>
          <ellipse cx="34" cy="24" rx="3.5" ry="2" fill="#dceeff"/>
        </svg>
      </div>`;
    root.classList.add('flying');
    document.body.append(fl); fl.append(rocket);
    /* "Say hi": mailto does nothing without a mail app, so also copy the address and say so */
    const bubble = fl.querySelector('.bubble'), hi = bubble.querySelector('span'), hiText = hi.textContent;
    let hiTimer = 0;
    bubble.addEventListener('click', () => {
      const addr = 'jainshaurya19@gmail.com';
      const done = () => { hi.textContent = 'Email copied ✓ ' + addr; bubble.classList.add('copied'); clearTimeout(hiTimer); hiTimer = setTimeout(() => { hi.textContent = hiText; bubble.classList.remove('copied'); }, 3200); };
      const fallback = () => { const t = document.createElement('textarea'); t.value = addr; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); try { document.execCommand('copy'); } catch (e) {} t.remove(); done(); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(addr).then(done, fallback); else fallback();
    });
    const fill = fl.querySelector('.fill');
    let cur = 0, raf = 0;
    const target = () => { const max = document.documentElement.scrollHeight - innerHeight; return max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0; };
    const draw = () => {
      const t = target(), diff = t - cur;
      cur = reduceMotion ? t : cur + diff * 0.14;
      const room = fl.clientHeight - rocket.getBoundingClientRect().height - 26;
      rocket.style.transform = `translate(-50%, ${(cur * room).toFixed(1)}px) rotate(180deg)`;
      fill.style.transform = `scaleY(${cur.toFixed(4)})`;
      rocket.style.setProperty('--boost', (0.8 + Math.min(1.2, Math.abs(diff) * 40)).toFixed(2));
      fl.classList.toggle('on', scrollY > 40);
      fl.classList.toggle('landed', t > 0.995);
      raf = Math.abs(t - cur) > 0.0004 ? requestAnimationFrame(draw) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
    addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', kick);
    draw();
  }

  /* Tile marquees: driven by scroll (rows slide in opposite directions as you scroll),
     eased so they glide, plus a slow drift so they never look frozen */
  const rows = $$('.tile-row');
  if (rows.length && !reduceMotion) {
    const state = rows.map((el, i) => ({ el, dir: el.classList.contains('rev') ? 1 : -1, cur: scrollY, seen: false, phase: i * 0.37 }));
    state.forEach(s => s.el.classList.add('js-scroll'));
    const seenObs = new IntersectionObserver(es => es.forEach(e => { const s = state.find(x => x.el === e.target); if (s) s.seen = e.isIntersecting; }));
    state.forEach(s => seenObs.observe(s.el));
    const t0 = performance.now();
    const loop = now => {
      const t = (now - t0) / 1000;
      for (const s of state) {
        if (!s.seen) { s.cur = scrollY; continue; }
        s.cur += (scrollY - s.cur) * 0.1;               // eased scroll position
        const half = s.el.scrollWidth / 2 || 1;          // each row holds two copies of its tiles
        const pos = s.cur * 0.55 + t * 18 + half * s.phase;
        const m = ((pos % half) + half) % half;
        s.el.style.transform = `translate3d(${s.dir < 0 ? -m : m - half}px, 0, 0)`;
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* Print button on the résumé page */
  $$('[data-print]').forEach(b => b.addEventListener('click', () => print()));

  /* Eval grid in the statement badge: 40 pass, 2 fail */
  const grid = $('.checks .grid');
  if (grid) for (let i = 0; i < 42; i++) grid.insertAdjacentHTML('beforeend', `<i${i === 17 || i === 33 ? ' class="x"' : ''}></i>`);

  /* Experience toggle */
  const toggle = $('.toggle');
  if (toggle) {
    const knob = toggle.querySelector('.knob');
    const tabs = [...toggle.querySelectorAll('button')];
    const placeKnob = () => {
      const b = toggle.querySelector('[aria-selected="true"]');
      knob.style.width = b.offsetWidth + 'px';
      knob.style.transform = `translateX(${b.offsetLeft}px)`;
    };
    tabs.forEach(b => b.addEventListener('click', () => {
      tabs.forEach(t => t.setAttribute('aria-selected', String(t === b)));
      $$('.job').forEach(j => j.classList.toggle('on', j.dataset.job === b.dataset.job));
      placeKnob(); fit();
    }));
    addEventListener('resize', placeKnob);
    document.fonts && document.fonts.ready.then(placeKnob);
    placeKnob();
  }

  /* Carousel arrows: each .rail-btns[data-for] scrolls the track with that id by one card */
  $$('.rail-btns[data-for]').forEach(g => {
    const track = document.getElementById(g.dataset.for);
    if (!track) return;
    const btns = [...g.querySelectorAll('button')];
    const sync = () => {
      const max = track.scrollWidth - track.clientWidth - 2;
      btns.forEach(b => b.disabled = +b.dataset.dir < 0 ? track.scrollLeft <= 2 : track.scrollLeft >= max);
    };
    btns.forEach(b => b.addEventListener('click', () => {
      const card = track.firstElementChild, gap = parseFloat(getComputedStyle(track).columnGap) || 16;
      track.scrollBy({ left: +b.dataset.dir * (card.offsetWidth + gap), behavior: reduceMotion ? 'auto' : 'smooth' });
    }));
    track.addEventListener('scroll', sync, { passive: true });
    addEventListener('resize', sync);
    sync();
  });

  /* Menu */
  const plus = $('.plus');
  if (plus) {
    plus.addEventListener('click', () => {
      const open = !root.classList.contains('menu-open');
      root.classList.toggle('menu-open', open);
      plus.setAttribute('aria-expanded', String(open));
    });
    $$('.menu a').forEach(a => a.addEventListener('click', () => { root.classList.remove('menu-open'); plus.setAttribute('aria-expanded', 'false'); }));
  }

  /* Scroll: nav state and scrubbed headlines */
  const scrubs = $$('[data-scrub]');
  let lastY = scrollY, ticking = false;
  const clamp01 = v => Math.max(0, Math.min(1, v));
  function onScroll() {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    root.classList.toggle('scrolled', y > 30);
    root.classList.toggle('nav-hide', y > vh * 0.6 && y > lastY);
    lastY = y;
    if (reduceMotion) return;
    scrubs.forEach((s, i) => {
      const b = s.getBoundingClientRect();
      const f = clamp01((vh * 0.92 - b.top) / (vh * 0.5) - i * 0.25);
      s.style.setProperty('--fill', (f * 100).toFixed(1) + '%');
    });
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* Reveal and nav highlighting */
  const rev = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rev.unobserve(e.target); } }), { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(n => {
    if (reduceMotion) return n.classList.add('in');
    const sibs = [...n.parentElement.children].filter(c => c.classList.contains('reveal'));
    n.style.setProperty('--d', Math.min(0.3, sibs.indexOf(n) * 0.08) + 's'); // gentle stagger within a group
    rev.observe(n);
  });
  const links = $$('.nav-links a[href^="#"]');
  if (links.length) {
    const spy = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(s => spy.observe(s));
  }
  /* Every other mailto link: a mail app may not exist, so also copy the address and show a toast */
  let toast, toastTimer = 0;
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="mailto:"]');
    if (!a || a.classList.contains('bubble')) return;
    const addr = a.getAttribute('href').slice(7).split('?')[0];
    const show = () => {
      if (!toast) { toast = document.createElement('div'); toast.className = 'toast'; toast.setAttribute('role', 'status'); document.body.append(toast); }
      toast.textContent = 'Email copied ✓ ' + addr; toast.classList.add('show');
      clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
    };
    const fallback = () => { const t = document.createElement('textarea'); t.value = addr; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); try { document.execCommand('copy'); } catch (err) {} t.remove(); show(); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(addr).then(show, fallback); else fallback();
  });

})();
