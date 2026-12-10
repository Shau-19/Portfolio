/* Stack map: a small rotating 3D graph of the projects and the tools each one uses.
   Plain canvas (no library). Drag to spin; hover a project to light up its tools. */
(() => {
  const fig = document.querySelector('.stackmap');
  if (!fig) return;
  const cv = fig.querySelector('canvas'), ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Project -> tools, taken from each repository's README / the résumé
  const PROJECTS = [
    ['Paper2Signal', '#e9ccff', ['LangGraph', 'FastAPI', 'ChromaDB', 'BM25', 'PyTorch', 'LoRA', 'GRPO']],
    ['Veritas AI', '#4da2ff', ['FastAPI', 'Celery', 'Redis', 'PostgreSQL', 'Docker', 'LoRA', 'Next.js']],
    ['Analyst', '#55db9c', ['FastAPI', 'LangChain', 'FAISS', 'SQL', 'MCP']],
    ['Fact Checker', '#fb4903', ['XLM-R', 'NLI', 'WhatsApp']],
    ['CurriculumGuard', '#ffd731', ['PyTorch', 'MLflow', 'DVC', 'PyPI']],
  ];

  const norm = v => { const l = Math.hypot(...v) || 1; return v.map(c => c / l); };
  const nodes = [], links = [];
  // Projects sit on an inner sphere (Fibonacci spread)
  PROJECTS.forEach(([name, color], i) => {
    const y = 1 - (i + 0.5) * 2 / PROJECTS.length, r = Math.sqrt(1 - y * y), t = i * 2.39996;
    nodes.push({ name, color, kind: 'p', p: [Math.cos(t) * r * 0.62, y * 0.62, Math.sin(t) * r * 0.62] });
  });
  // Tools sit on an outer sphere, near the projects that use them
  const toolIdx = new Map();
  PROJECTS.forEach(([, , tools], pi) => tools.forEach(tool => {
    if (!toolIdx.has(tool)) toolIdx.set(tool, nodes.push({ name: tool, kind: 't', users: [] }) - 1);
    const ti = toolIdx.get(tool);
    nodes[ti].users.push(pi);
    links.push([pi, ti]);
  }));
  [...toolIdx.values()].forEach((ti, k) => {
    const n = nodes[ti];
    const m = n.users.reduce((a, pi) => a.map((c, j) => c + nodes[pi].p[j]), [0, 0, 0]);
    const a = k * 2.39996, jit = [Math.cos(a) * 0.5, Math.sin(k * 1.7) * 0.5, Math.sin(a) * 0.5];
    n.p = norm(norm(m).map((c, j) => c + jit[j]));
  });
  fig.querySelector('.count').textContent = `${PROJECTS.length} projects · ${toolIdx.size} tools`;

  let W = 0, H = 0, dpr = 1, ry = 0.6, rx = 0.38, vy = reduce ? 0 : 0.0035, drag = null, hover = -1, seen = true, raf = 0;
  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const project = p => {
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
    const x1 = p[0] * cy + p[2] * sy, z1 = -p[0] * sy + p[2] * cy;
    const y2 = p[1] * cx - z1 * sx, z2 = p[1] * sx + z1 * cx;
    const s = 2.8 / (2.8 + z2), R = Math.min(W, H) * 0.4;
    return { x: W / 2 + x1 * R * s, y: H / 2 + y2 * R * s, z: z2, s };
  };

  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    const pts = nodes.map(n => project(n.p));
    const lit = hover >= 0 ? new Set(links.filter(l => l[0] === hover).map(l => l[1])) : null;
    // links
    for (const [a, b] of links) {
      const A = pts[a], B = pts[b], on = hover === a;
      const depth = 0.55 - (A.z + B.z) * 0.18;
      ctx.strokeStyle = on ? 'rgba(0,0,0,.85)' : `rgba(0,0,0,${(lit ? 0.06 : 0.22) * depth * 1.6})`;
      ctx.lineWidth = on ? 1.6 : 1;
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
    }
    // nodes, back to front
    const order = nodes.map((n, i) => i).sort((i, j) => pts[j].z - pts[i].z);
    const alphaOf = i => {
      const fade = Math.max(0.25, Math.min(1, 0.75 - pts[i].z * 0.45));
      return lit && i !== hover && !lit.has(i) ? fade * 0.3 : fade;
    };
    for (const i of order) {
      const n = nodes[i], P = pts[i];
      ctx.globalAlpha = alphaOf(i);
      if (n.kind === 'p') {
        ctx.fillStyle = n.color; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(P.x, P.y, 7.5 * P.s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else {
        ctx.fillStyle = '#000';
        ctx.beginPath(); ctx.arc(P.x, P.y, 2.6 * P.s, 0, Math.PI * 2); ctx.fill();
      }
    }
    // labels: projects first, then tools front to back; skip a tool label that would overlap one already drawn
    const placed = [];
    const labelOrder = [...order].reverse().sort((i, j) => (nodes[i].kind === 'p' ? 0 : 1) - (nodes[j].kind === 'p' ? 0 : 1));
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    for (const i of labelOrder) {
      const n = nodes[i], P = pts[i], isP = n.kind === 'p';
      const show = isP || i === hover || (lit && lit.has(i)) || P.z < 0.35;
      if (!show) continue;
      ctx.font = isP ? `700 ${Math.round(12 * P.s)}px Inter, system-ui, sans-serif` : `600 ${Math.round(10 * P.s)}px Inter, system-ui, sans-serif`;
      const w = ctx.measureText(n.name).width, h = isP ? 13 : 11, ty = P.y - (isP ? 12 : 7) * P.s;
      const box = { x0: P.x - w / 2 - 2, x1: P.x + w / 2 + 2, y0: ty - h, y1: ty + 2 };
      const hit = placed.some(b => box.x0 < b.x1 && box.x1 > b.x0 && box.y0 < b.y1 && box.y1 > b.y0);
      if (hit && !isP && !(lit && lit.has(i))) continue;
      placed.push(box);
      ctx.globalAlpha = alphaOf(i);
      ctx.lineWidth = 3.5; ctx.strokeStyle = '#fff'; ctx.strokeText(n.name, P.x, ty);
      ctx.fillStyle = '#000'; ctx.fillText(n.name, P.x, ty);
    }
    ctx.globalAlpha = 1;
    fig._pts = pts;
  };

  const loop = () => {
    raf = 0;
    if (!drag) ry += vy;
    draw();
    if (seen && !document.hidden && (vy || drag)) raf = requestAnimationFrame(loop);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); fig.classList.add('grabbing'); kick(); });
  cv.addEventListener('pointermove', e => {
    if (drag) {
      ry += (e.clientX - drag.x) * 0.01;
      rx = Math.max(-1.2, Math.min(1.2, rx + (e.clientY - drag.y) * 0.01));
      drag = { x: e.clientX, y: e.clientY };
      return;
    }
    const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, pts = fig._pts || [];
    let best = -1, bd = 16;
    nodes.forEach((n, i) => { if (n.kind === 'p' && pts[i]) { const d = Math.hypot(pts[i].x - mx, pts[i].y - my); if (d < bd) { bd = d; best = i; } } });
    if (best !== hover) { hover = best; draw(); }
  });
  const end = () => { drag = null; fig.classList.remove('grabbing'); kick(); };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('pointerleave', () => { if (hover !== -1) { hover = -1; draw(); } });

  new IntersectionObserver(es => { seen = es[0].isIntersecting; if (seen) kick(); }).observe(fig);
  document.addEventListener('visibilitychange', kick);
  addEventListener('resize', () => { size(); draw(); });
  size(); draw(); kick();
})();
