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

  /* Hero: the last line of the headline cycles, blurring out and back in */
  const rot = $('.hero .rot i');
  if (rot && !reduceMotion) {
    const lines = ['its work.', 'its sources.', 'its evals.', 'its receipts.'];
    const colors = ['var(--sun)', 'var(--mint)', 'var(--lavender)', 'var(--blue)'];
    let k = 0;
    setInterval(() => {
      if (document.hidden) return;
      rot.classList.add('out');
      setTimeout(() => { k = (k + 1) % lines.length; rot.textContent = lines[k]; rot.parentElement.style.setProperty('--rc', colors[k]); rot.classList.remove('out'); }, 400);
    }, 2800);
  }

  /* Rocket: a scroll-progress track down the right edge. The rocket descends toward a planet
     as you read, eased so it glides; the flame grows with scroll speed. */
  const rocket = $('.hero .rocket');
  if (rocket) {
    const fl = document.createElement('div');
    fl.className = 'flight'; fl.setAttribute('aria-hidden', 'true');
    fl.innerHTML = '<i class="track"></i><i class="fill"></i><i class="planet"></i>';
    document.body.append(fl); fl.append(rocket);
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
})();
