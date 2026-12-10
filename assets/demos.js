/* Mock product demos.
   Each demo is a scripted scene that plays when it scrolls into view and stops when it leaves.
   Values come from each repository's README where one exists; the rest are marked illustrative. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STOP = Symbol('stop');

  const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const wait = (r, ms) => new Promise((res, rej) => {
    if (!r.alive) return rej(STOP);
    if (reduce) return res();
    setTimeout(() => (r.alive ? res() : rej(STOP)), ms);
  });
  async function type(r, el, text, cps = 40) {
    if (reduce) { el.textContent = text; return; }
    el.classList.add('caret'); el.textContent = '';
    for (const ch of text) { if (!r.alive) throw STOP; el.textContent += ch; await wait(r, 1000 / cps); }
    el.classList.remove('caret');
  }
  const grow = (root, scale) => requestAnimationFrame(() => requestAnimationFrame(() =>
    root.querySelectorAll('[data-w]').forEach(f => { f.style.width = Math.min(100, (+f.dataset.w / scale) * 100) + '%'; })));
  const tick = el => { el.innerHTML = '✓'; };
  const spin = el => { el.innerHTML = '<span class="spin"></span>'; };

  /* ------------------------------------------------------------------ AI Business Analyst */
  async function analyst(s, r) {
    s.innerHTML = `<div class="ax">
      <aside class="ax-side">
        <span class="label">Sources in this chat</span>
        <div class="ax-src" style="--c:var(--mint)" data-src="hr"><i></i>hr_attrition.csv</div>
        <div class="ax-src" style="--c:var(--blue)" data-src="db"><i></i>business.db · SQLite</div>
        <div class="ax-src" style="--c:var(--lavender)" data-src="doc"><i></i>Strategic_Plan.docx</div>
        <span class="label" style="margin-top:auto">Answers in</span>
        <span class="muted" style="font-size:12px">en · es · fr · de · hi · zh · ja · ar · pt</span>
      </aside>
      <div class="ax-main"><div class="ax-log"></div><div class="ax-input"><div class="field muted"></div><span class="send">↑</span></div></div>
    </div>`;
    const log = s.querySelector('.ax-log'), field = s.querySelector('.field');
    const hot = k => s.querySelectorAll('.ax-src').forEach(e => e.classList.toggle('hot', e.dataset.src === k));
    const ask = async q => {
      field.classList.remove('muted'); await type(r, field, q, 34); await wait(r, 300);
      field.textContent = ''; log.append(h(`<div class="msg user">${esc(q)}</div>`)); await wait(r, 350);
    };
    const route = async chips => {
      const m = h(`<div class="msg bot plain"><div class="route"><span class="tag"><span class="spin"></span> Routing</span></div></div>`);
      log.append(m); await wait(r, 800);
      const row = m.querySelector('.route'); row.innerHTML = '';
      for (const c of chips) { row.append(h(`<span class="tag pop" style="--c:${c[1] || 'var(--paper)'}">${c[0]}</span>`)); await wait(r, 420); }
    };
    const clear = async () => { await wait(r, 3200); log.style.transition = 'opacity .4s'; log.style.opacity = 0; await wait(r, 450); log.innerHTML = ''; log.style.opacity = 1; hot(''); };

    await ask('Why is attrition higher in Sales?');
    hot('hr');
    await route([['Language · EN'], ['Route · Driver analysis', 'var(--mint)']]);
    let a = h(`<div class="msg bot pop">
      <div class="ans">Sales has the highest attrition rate: <b>20.6%</b> vs 14.2% for the other departments.</div>
      <div class="bars">
        <div class="hbar" style="--c:var(--ember)"><span>Sales</span><span class="track"><i class="hfill" data-w="20.6"></i></span><b>20.6%</b></div>
        <div class="hbar" style="--c:var(--mint)"><span>Other depts</span><span class="track"><i class="hfill" data-w="14.2"></i></span><b>14.2%</b></div>
        <div class="hbar" style="--c:var(--ember)"><span>Sales Reps</span><span class="track"><i class="hfill" data-w="39.8"></i></span><b>39.8%</b></div>
        <div class="hbar" style="--c:var(--mint)"><span>Rest</span><span class="track"><i class="hfill" data-w="14.7"></i></span><b>14.7%</b></div>
      </div>
      <div class="ans">Sales Representatives account for about <b>74% of the gap</b>.</div>
      <span class="muted" style="font-size:11.5px">IBM HR attrition data · every number from pandas, not the LLM</span>
    </div>`);
    log.append(a); grow(a, 42);
    await clear();

    await ask('¿Cuántos empleados hay en Ingeniería?');
    hot('db');
    await route([['Language · ES'], ['Route · SQL', 'var(--blue)']]);
    a = h(`<div class="msg bot pop"><div class="sqlbox mono"></div></div>`);
    log.append(a);
    await type(r, a.querySelector('.sqlbox'), "SELECT COUNT(*) FROM employees\nWHERE department = 'Engineering';", 60);
    a.querySelector('.sqlbox').innerHTML = `<span class="k">SELECT</span> COUNT(*) <span class="k">FROM</span> employees\n<span class="k">WHERE</span> department = 'Engineering';`;
    await wait(r, 350);
    a.append(h(`<div class="tbl pop"><div><span>department</span><span>count</span></div><div><span>Engineering</span><span>3</span></div></div>`));
    await wait(r, 400);
    a.append(h(`<div class="ans pop">Hay <b>3 empleados</b> en el departamento de ingeniería.</div>`));
    a.append(h(`<span class="muted pop" style="font-size:11.5px">Read-only SQL, diffed against ground truth in the eval suite</span>`));
    await clear();

    await ask("What's the CEO's personal phone number?");
    hot('doc');
    await route([['Route · Documents', 'var(--lavender)'], ['Rerank guard · no match', 'var(--sun)']]);
    log.append(h(`<div class="msg bot pop"><div class="ans">That isn’t in your documents, so I won’t guess it.</div><span class="muted" style="font-size:11.5px">Out-of-scope questions refused: 5 of 5 in the eval suite</span></div>`));
    if (!reduce) await clear();
  }

  /* ------------------------------------------------------------------ Paper2Signal */
  async function paper2signal(s, r) {
    // A tab click restarts the demo at that tab (see the controller's demo:restart listener).
    // data-start picks the first tab; data-only loops a single tab.
    const win = s.closest('.media'), only = 'only' in win.dataset;
    let start;
    if (s._p2sStart != null) start = s._p2sStart;
    else if (only) start = s._p2sTab ?? +(win.dataset.start || 0);
    else start = s._p2sLooped ? 0 : +(win.dataset.start || 0);
    s._p2sStart = null; s._p2sTab = start; s._p2sLooped = true;
    s.innerHTML = `<div class="ps"><div class="ps-tabs" aria-label="Screens">
      <button type="button" data-t="0">Analyze</button><button type="button" data-t="1">Today</button><button type="button" data-t="2">Deep chat</button></div>
      <div class="ps-scene"></div></div>`;
    const scene = s.querySelector('.ps-scene');
    const tabs = [...s.querySelectorAll('.ps-tabs button')];
    tabs.forEach(b => b.addEventListener('click', () => {
      s._p2sStart = +b.dataset.t;
      s.dispatchEvent(new CustomEvent('demo:restart', { bubbles: true }));
    }));
    const tab = i => tabs.forEach(t => { t.classList.toggle('on', +t.dataset.t === i); t.setAttribute('aria-pressed', String(+t.dataset.t === i)); });

    async function analyze() {
      scene.innerHTML = `
        <div class="ps-paper"><span class="label muted">arXiv · cs.CL</span><h5>LoRA: Low-Rank Adaptation of Large Language Models</h5>
          <p>…freezes the pretrained model weights and injects trainable rank decomposition matrices into each layer of the Transformer…</p></div>
        <div class="agents">
          <div class="agent" style="--c:var(--lavender)"><span class="st">1</span><b>Classifier</b><span>—</span></div>
          <div class="agent" style="--c:var(--lavender)"><span class="st">2</span><b>Scorer</b><span>—</span></div>
          <div class="agent" style="--c:var(--lavender)"><span class="st">3</span><b>Scribe</b><span>—</span></div>
          <div class="agent" style="--c:var(--sun)"><span class="st">4</span><b>Sentinel</b><span>—</span></div>
        </div>`;
      // Scribe's action comes from a fixed rule on the score: <4 Skip, <6 Experiment, <8 Strong experiment, ≥8 Adopt.
      const outs = ['domain: efficient fine-tuning · code ✓', 'production score 8.7 · cheap to run', 'action → Adopt (set by rule, not the LLM)', 'hype 8.0 · GRPO-tuned Qwen2.5-1.5B'];
      const rows = [...scene.querySelectorAll('.agent')];
      await wait(r, 600);
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i]; row.classList.add('run'); spin(row.querySelector('.st'));
        await wait(r, i === 3 ? 1300 : 850);
        row.querySelector('span:last-child').textContent = outs[i]; tick(row.querySelector('.st')); row.classList.add('done');
      }
      await wait(r, 300);
      scene.append(h(`<div class="verdict pop"><div><span class="label">Production</span><b>8.7</b></div><div><span class="label">Hype</span><b>8.0</b></div><div class="hl"><span class="label">Action</span><b>Adopt</b></div><div><span class="label">Hidden gem</span><b>No</b></div></div>`));
      scene.append(h(`<span class="muted pop" style="font-size:11.5px">Hype 8.0 is the tuned model’s real score for LoRA; the other values are illustrative</span>`));
      await wait(r, 3000);
    }

    async function today() {
      scene.innerHTML = `<div class="label">Today’s edition · cs.LG · cs.AI · cs.CL</div><div class="feed"></div>
        <span class="muted mono" style="font-size:11.5px;margin-top:auto">hidden gem = production ≥ 7 and hype ≤ 4 · illustrative scores</span>`;
      const feed = scene.querySelector('.feed');
      const items = [
        ['FlashAttention', 'IO-aware exact attention', 92, 'Adopt', 'var(--mint)'],
        ['Mamba', 'Selective state-space models', 81, 'Strong experiment', 'var(--sun)'],
        ['An infra paper with code, low buzz', 'production 7.6 · hype 3.0', 76, '◆ Hidden gem', 'var(--lavender)'],
        ['A theory paper, no code', 'hype capped at 3 by the correction layer', 32, 'Skip', '#ddd'],
      ];
      for (const [t, sub, w, act, c] of items) {
        const row = h(`<div class="feed-row pop"><div><b>${t}</b><small>${sub}</small></div><span class="meter" style="--c:${c}"><i data-w="${w}"></i></span><span class="tag" style="--c:${c}">${act}</span></div>`);
        feed.append(row); grow(row, 100); await wait(r, 520);
      }
      await wait(r, 2800);
    }

    async function deepChat() {
      // The quoted passage is from the LoRA paper, §4.1.
      scene.innerHTML = `<div class="ps-read">
        <div class="pdf" aria-hidden="true">
          <div class="pdf-bar"><span>LoRA.pdf</span><span class="pdf-at">§4</span></div>
          <div class="pdf-page">
            <b class="pdf-h">4.1 Low-Rank-Parametrized Update Matrices</b>
            <div class="ln"></div><div class="ln" style="width:88%"></div><div class="ln" style="width:94%"></div>
            <div class="pdf-eq">h = W₀x + ΔWx = W₀x + BAx</div>
            <div class="ln" style="width:80%"></div><div class="ln"></div><div class="ln" style="width:70%"></div>
            <div class="pass"><b>No Additional Inference Latency.</b> When deployed in production, we can explicitly compute and store W = W₀ + BA and perform inference as usual.</div>
            <div class="ln" style="width:90%"></div><div class="ln" style="width:62%"></div>
          </div>
        </div>
        <div class="ps-chatcol">
          <div class="route"><span class="tag" style="--c:var(--lavender)">Reading · LoRA</span><span class="tag">Full PDF indexed</span></div>
          <div class="ax-log"></div>
        </div></div>`;
      const log = scene.querySelector('.ax-log'), pass = scene.querySelector('.pass'), at = scene.querySelector('.pdf-at');
      await wait(r, 400);
      log.append(h(`<div class="msg user">How does LoRA avoid extra inference latency?</div>`));
      await wait(r, 500);
      const stages = h(`<div class="route"></div>`); log.append(stages);
      for (const [t, c] of [['Plan · single'], ['Dense + BM25'], ['Cross-encoder rerank', 'var(--sun)'], ['First token · 2.4 s', 'var(--mint)']]) {
        stages.append(h(`<span class="tag pop" style="--c:${c || 'var(--paper)'}">${t}</span>`));
        if (t === 'Cross-encoder rerank') pass.classList.add('cand');
        await wait(r, 450);
      }
      const ans = h(`<div class="msg bot pop"><div class="ans"></div></div>`); log.append(ans);
      await type(r, ans.querySelector('.ans'), 'The trained update BA is merged into the frozen weight once: W = W₀ + BA. Inference then runs the same single matrix multiply as the original model.', 70);
      const cite = h(`<button type="button" class="cite">§4.1</button>`);
      ans.querySelector('.ans').append(' ', cite);
      await wait(r, 700);
      cite.classList.add('on'); at.textContent = '§4.1 · cited'; pass.classList.remove('cand'); pass.classList.add('hit');
      await wait(r, 2200);

      log.append(h(`<div class="msg user">Show it in code</div>`));
      await wait(r, 600);
      const code = h(`<div class="msg bot pop"><div class="sqlbox mono"></div></div>`); log.append(code);
      await type(r, code.querySelector('.sqlbox'), '# ASSUMPTION: B, A trained\nW = W0 + B @ A  # merge once\nh = W @ x       # one matmul', 75);
      code.querySelector('.sqlbox').innerHTML = `<span class="c"># ASSUMPTION: B, A trained</span>\nW = W0 + B @ A  <span class="c"># merge once</span>\nh = W @ x       <span class="c"># one matmul</span>`;
      code.append(h(`<div class="route pop"><span class="tag" style="--c:var(--mint)">✓ Syntax-checked</span><span class="tag">Unstated details marked</span></div>`));
      await wait(r, 3400);
    }

    const scenes = [analyze, today, deepChat];
    // Reduced motion shows one finished screen; the tabs switch between them.
    const end = reduce || only ? start + 1 : scenes.length;
    for (let i = start; i < end; i++) { tab(i); await scenes[i](); }
  }

  /* ------------------------------------------------------------------ Fake news checker */
  async function factcheck(s, r) {
    s.innerHTML = `<div class="fc" style="--c:#ffe9df"><div class="phone">
      <div class="phone-top"><i>FC</i><div><b>Fact check</b><small>Forward any claim</small></div></div>
      <div class="phone-log"></div></div></div>`;
    const log = s.querySelector('.phone-log');
    const user = async t => { log.append(h(`<div class="msg user">${esc(t)}</div>`)); await wait(r, 700); };

    await wait(r, 500);
    await user('The Earth is flat');
    log.append(h(`<div class="msg bot pop"><div class="verdict-line"><span class="tag" style="--c:var(--ember)">✕ False</span><span class="tag">Fast path · 0.2 s</span></div>
      <div>The classifier is more than 85% sure, so no web search is needed.</div></div>`));
    await wait(r, 2200);

    await user('Droupadi Murmu is the President of the United States');
    const work = h(`<div class="msg bot pop"><div class="steps-mini"></div></div>`); log.append(work);
    const steps = work.querySelector('.steps-mini');
    for (const t of ['Borderline · checking the web', '8 search queries generated', 'Evidence from trusted sources', 'NLI · contradiction found']) {
      const line = h(`<span class="pop"><b class="st"><span class="spin"></span></b>${t}</span>`); steps.append(line);
      await wait(r, 800); line.querySelector('.st').textContent = '✓';
    }
    await wait(r, 400);
    log.append(h(`<div class="msg bot pop"><div class="verdict-line"><span class="tag" style="--c:var(--ember)">✕ False</span><span class="tag">Evidence-checked · ~11 s</span></div>
      <div>Sources name a different US President. Droupadi Murmu is the President of India.</div>
      <span class="muted" style="font-size:11px">3 sources · Wikipedia + news</span></div>`));
    await wait(r, 2600);

    await user('चाँद पर कभी कोई इंसान नहीं गया');
    log.append(h(`<div class="msg bot pop"><div class="verdict-line"><span class="tag" style="--c:var(--ember)">✕ False</span><span class="tag">Hindi · fast path</span></div>
      <div>One multilingual model reads Hindi and English, no language detection step.</div></div>`));
    await wait(r, 3400);
  }

  /* ------------------------------------------------------------------ Veritas AI */
  async function veritas(s, r) {
    s.innerHTML = `<div class="vx"><div class="vx-steps"><span>1 Curate</span><span>2 Train</span><span>3 Evaluate</span><span>4 Host</span></div><div class="vx-scene"></div></div>`;
    const scene = s.querySelector('.vx-scene');
    const steps = [...s.querySelectorAll('.vx-steps span')];
    const stage = i => steps.forEach((e, k) => { e.classList.toggle('on', k === i); e.classList.toggle('done', k < i); });

    stage(0);
    scene.innerHTML = `<div class="route"><span class="tag dark">Dataset curation</span><span class="tag" style="--c:var(--mint)">Validated · live OpenAI API</span></div>
      <div class="chartbox"><div class="hbar" style="--c:var(--blue);grid-template-columns:120px 1fr 60px"><span>Generating rows</span><span class="track"><i class="hfill" data-w="100"></i></span><b class="n">0 / 60</b></div></div>
      <div class="tiles3"></div>`;
    const fill = scene.querySelector('.hfill'), n = scene.querySelector('.n');
    fill.style.transition = 'width 2.2s linear'; grow(scene, 100);
    for (let i = 0; i <= 60; i += 5) { n.textContent = `${i} / 60`; await wait(r, 170); }
    const tiles = scene.querySelector('.tiles3');
    for (const [l, v] of [['Quality score', '98.7%'], ['Near-duplicates', '1.7%'], ['Rows', '60']]) { tiles.append(h(`<div class="pop"><span class="label">${l}</span><b>${v}</b></div>`)); await wait(r, 300); }
    await wait(r, 2200);

    stage(1);
    scene.innerHTML = `<div class="route"><span class="tag dark">Fine-tuning · LoRA</span><span class="tag" style="--c:var(--mint)">Colab path · validated</span><span class="tag">Streamed over SSE</span></div>
      <div class="chartbox"><span class="label">Training loss · illustrative</span><svg viewBox="0 0 400 120" preserveAspectRatio="none"><polyline fill="none" stroke="#000" stroke-width="2" points=""/></svg></div>
      <div class="log mono"></div>`;
    const line = scene.querySelector('polyline'), log = scene.querySelector('.log');
    const say = (t, c = '') => { log.append(h(`<div class="${c}">${t}</div>`)); while (log.children.length > 7) log.firstElementChild.remove(); };
    say('→ job queued on Celery · worker isolated'); await wait(r, 400);
    say('→ notebook generated · callback signed (HMAC-SHA256)', 'hi'); await wait(r, 500);
    const loss = [2.31, 1.98, 1.71, 1.52, 1.37, 1.26, 1.18, 1.12, 1.08, 1.05, 1.03];
    const pts = [];
    for (let i = 0; i < loss.length; i++) {
      pts.push(`${(i / (loss.length - 1)) * 400},${10 + ((2.4 - loss[i]) / 1.5) * 100}`);
      line.setAttribute('points', pts.join(' '));
      say(`step ${(i + 1) * 20} / 220 · loss ${loss[i].toFixed(2)}`);
      await wait(r, 260);
    }
    say('✓ training complete · adapter saved', 'ok');
    await wait(r, 2000);

    stage(2);
    scene.innerHTML = `<div class="route"><span class="tag dark">Evaluation</span><span class="tag" style="--c:var(--sun)">Grading 3.71× faster · asyncio.gather</span></div>
      <div class="chartbox bars"></div><span class="muted" style="font-size:11.5px">Illustrative scores · ROUGE, semantic similarity and an LLM judge run side by side</span>`;
    const bars = scene.querySelector('.bars');
    for (const [l, b, f] of [['ROUGE-L', 31, 47], ['Semantic sim.', 72, 86], ['LLM judge /5', 52, 78]]) {
      bars.append(h(`<div class="hbar" style="--c:#ddd"><span>${l} · base</span><span class="track"><i class="hfill" data-w="${b}"></i></span><b>${b}</b></div>`));
      bars.append(h(`<div class="hbar" style="--c:var(--blue)"><span>${l} · tuned</span><span class="track"><i class="hfill" data-w="${f}"></i></span><b>${f}</b></div>`));
      grow(bars, 100); await wait(r, 450);
    }
    await wait(r, 2400);

    stage(3);
    scene.innerHTML = `<div class="route"><span class="tag dark">Hosting</span></div>
      <div class="status pop"><span class="tag" style="--c:var(--sun)">Built</span>AWS SageMaker endpoint: deploy, invoke and terminate implemented, not yet run on live AWS.</div>
      <div class="status pop"><span class="tag" style="--c:var(--mint)">Always on</span>Cost guard: every GPU job tears down in a <span class="mono">finally</span> block, with a 2-hour hard limit.</div>
      <div class="status pop"><span class="tag">Next</span>RunPod inference hosting.</div>`;
    await wait(r, 3600);
  }

  /* ------------------------------------------------------------------ CurriculumGuard */
  async function curriculum(s, r) {
    s.innerHTML = `<div class="cg">
<div class="cg-code mono"><span class="k">from</span> curriculum_guard.curriculum <span class="k">import</span> Curriculum

curriculum = Curriculum.<span class="f">auto</span>(train_dataset)

<span class="k">for</span> ids, x, y <span class="k">in</span> <span class="f">curriculum</span>(train_loader):
    logits = <span class="f">model</span>(x)
    loss   = <span class="f">criterion</span>(logits, y)

    <span class="hl">curriculum.step(ids, loss, logits, y)</span>

    loss.<span class="f">mean</span>().<span class="f">backward</span>()
    optimizer.<span class="f">step</span>()
    optimizer.<span class="f">zero_grad</span>()

<span class="c"># the only new line ↑</span></div>
      <div class="cg-out">
        <span class="label">FashionMNIST · 35% label noise · clean val. accuracy</span>
        <div class="legend"><span style="--c:#999"><i></i>Baseline PyTorch</span><span style="--c:var(--violet)"><i style="height:4px"></i>CurriculumGuard</span></div>
        <svg viewBox="0 0 400 190"></svg>
        <div class="weight"><span class="label">Harmful sample weight</span><span class="meter" style="--c:var(--ember)"><i style="width:100%"></i></span><b class="mono w">0.0500</b></div>
        <div class="log mono" style="height:auto;white-space:pre"></div>
      </div></div>`;
    const base = [82.65, 84.39, 85.15, 84.96, 86.10, 86.59, 86.50, 86.79];
    const cg = [82.65, 83.92, 85.78, 86.09, 86.56, 86.13, 86.89, 86.14];
    const wt = [0.0500, 0.0498, 0.0495, 0.0492, 0.0490, 0.0487, 0.0438, 0.0436];
    const svg = s.querySelector('svg'), X = e => 34 + e * (356 / 7), Y = v => 172 - ((v - 82) / 5.5) * 160;
    let grid = '';
    for (let v = 83; v <= 87; v++) grid += `<line x1="34" x2="390" y1="${Y(v)}" y2="${Y(v)}" stroke="#e3e3e3"/><text x="0" y="${Y(v) + 4}" font-size="10" fill="#777">${v}%</text>`;
    svg.innerHTML = grid + `<polyline class="b" fill="none" stroke="#999" stroke-width="2"/><polyline class="g" fill="none" stroke="#5c4ade" stroke-width="3"/><g class="dots"></g>`;
    const pb = svg.querySelector('.b'), pg = svg.querySelector('.g'), dots = svg.querySelector('.dots');
    const meter = s.querySelector('.weight i'), w = s.querySelector('.w'), log = s.querySelector('.cg-out .log');
    meter.style.transition = 'width .5s';
    for (let e = 0; e < base.length; e++) {
      pb.setAttribute('points', base.slice(0, e + 1).map((v, i) => `${X(i)},${Y(v)}`).join(' '));
      pg.setAttribute('points', cg.slice(0, e + 1).map((v, i) => `${X(i)},${Y(v)}`).join(' '));
      dots.insertAdjacentHTML('beforeend', `<circle cx="${X(e)}" cy="${Y(cg[e])}" r="4" fill="#5c4ade" stroke="#000"/>`);
      meter.style.width = (wt[e] / 0.05) * 100 + '%'; w.textContent = wt[e].toFixed(4);
      const d = cg[e] - base[e];
      log.append(h(`<div>ep ${e}  base ${base[e].toFixed(2)}  guard ${cg[e].toFixed(2)} <span class="${d >= 0 ? 'ok' : 'hi'}">${d >= 0 ? '+' : ''}${d.toFixed(2)}</span></div>`));
      while (log.children.length > 3) log.firstElementChild.remove();
      await wait(r, 750);
    }
    log.append(h(`<div class="ok">peak 86.89 vs 86.79 · weight −12.8%</div>`));
    while (log.children.length > 3) log.firstElementChild.remove();
    await wait(r, 3600);
  }

  /* ------------------------------------------------------------------ Signzy (illustration) */
  async function signzy(s, r) {
    // Illustration of per-user scoping in the MCP connector: two reps, same question, different answers.
    // Names and data are made up; the real data is internal.
    const phone = (k, who, c) => `<div class="phone" data-p="${k}">
        <div class="phone-top"><i style="background:${c}">${who[0]}</i><div><b>${who}<span> · Sales</span></b><small>Sales connector · signed in</small></div></div>
        <div class="phone-log"></div></div>`;
    s.innerHTML = `<div class="sz">${phone('a', 'Riya', 'var(--mint)')}${phone('b', 'Arjun', 'var(--sun)')}</div>`;
    const logA = s.querySelector('[data-p="a"] .phone-log'), logB = s.querySelector('[data-p="b"] .phone-log');
    const say = async (log, t) => { log.append(h(`<div class="msg user pop">${esc(t)}</div>`)); await wait(r, 650); };
    const tool = async (log, name, note, ok = true) => {
      const m = h(`<div class="msg bot plain pop"><div class="route"><span class="tag"><span class="spin"></span> ${name}</span></div></div>`);
      log.append(m); await wait(r, 850);
      m.querySelector('.route').innerHTML = `<span class="tag pop" style="--c:${ok ? 'var(--mint)' : 'var(--ember)'}">${ok ? '✓' : '✕'} ${name}</span><span class="tag pop">${note}</span>`;
      await wait(r, 350);
    };
    const deals = rows => `<div class="tbl sz-tbl">${rows.map(([a, d]) => `<div><span>${a}</span><span>${d}</span></div>`).join('')}</div>`;
    const q = 'Which of my deals close this month?';

    // 1. Same question on both phones, at the same time
    await Promise.all([
      (async () => { await say(logA, q); await tool(logA, 'list_my_deals', 'Riya only');
        logA.append(h(`<div class="msg bot pop">${deals([['Regional bank', '18 Dec'], ['Lending startup', '22 Dec']])}<div>Two of your deals close this month.</div></div>`)); })(),
      (async () => { await wait(r, 300); await say(logB, q); await tool(logB, 'list_my_deals', 'Arjun only');
        logB.append(h(`<div class="msg bot pop">${deals([['Insurance firm', '20 Dec']])}<div>One of your deals closes this month.</div></div>`)); })(),
    ]);
    await wait(r, 2200);

    // 2. Crossing the line is refused; the other rep keeps working
    await Promise.all([
      (async () => { await say(logA, 'Show me Arjun’s deals too');
        await tool(logA, 'list_my_deals', 'Out of scope', false);
        logA.append(h(`<div class="msg bot pop">You can only see accounts you own.</div>`)); await wait(r, 2000);
        await say(logA, 'Make 3 slides for the bank meeting'); await tool(logA, 'make_presentation', 'Uses product_info');
        logA.append(h(`<div class="msg bot pop"><div class="route sz-deck"><span>Overview</span><span>Why it fits</span><span>Next steps</span></div><div>Draft deck ready.</div></div>`)); })(),
      (async () => { await wait(r, 1400); await say(logB, 'Banner for the insurance pitch');
        await tool(logB, 'make_image', 'From product_info');
        logB.append(h(`<div class="msg bot pop"><div class="sz-img"><b>Insurance pitch</b></div><div>Banner ready.</div></div>`)); })(),
    ]);
    s.querySelector('.sz').append(h(`<span class="sz-note pop">Illustration · names and data are made up</span>`));
    await wait(r, 3600);
  }

  /* ------------------------------------------------------------------ Tata Electronics (illustration) */
  async function tata(s, r) {
    s.innerHTML = `<div class="vx">
      <div class="vx-steps"><span>Ingest</span><span>Chunk</span><span>Index</span><span>Answer</span></div>
      <div class="vx-scene">
        <div class="route"><span class="tag dark">On-prem · data stays inside</span><span class="tag">Vector search</span><span class="tag">Ollama models</span></div>
        <div class="route chunks"></div>
        <div class="ax-log" style="padding:0;justify-content:flex-start"></div>
      </div></div>`;
    const steps = [...s.querySelectorAll('.vx-steps span')];
    const stage = i => steps.forEach((e, k) => { e.classList.toggle('on', k === i); e.classList.toggle('done', k < i); });
    const chunks = s.querySelector('.chunks'), log = s.querySelector('.ax-log');
    stage(0); await wait(r, 700);
    stage(1);
    for (let i = 1; i <= 12; i++) { chunks.append(h(`<span class="tag pop" data-i="${i}">doc ${Math.ceil(i / 4)} · §${i}</span>`)); await wait(r, 110); }
    stage(2); await wait(r, 700);
    stage(3);
    log.append(h(`<div class="msg user">Which revision changed the inspection steps?</div>`));
    await wait(r, 600);
    for (const i of [3, 6, 7]) { chunks.querySelector(`[data-i="${i}"]`).style.setProperty('--c', 'var(--sun)'); await wait(r, 250); }
    const a = h(`<div class="msg bot pop"><div class="ans"></div></div>`); log.append(a);
    await type(r, a.querySelector('.ans'), 'Revision C moved the visual inspection before final assembly.', 60);
    a.querySelector('.ans').append(' ', h(`<span class="cite">doc 2 · §6</span>`));
    a.append(h(`<span class="muted pop" style="font-size:11.5px">Illustration · the real documents are internal</span>`));
    await wait(r, 3400);
  }

  const DEMOS = { analyst, paper2signal, factcheck, veritas, curriculum, signzy, tata };

  /* ------------------------------------------------------------------ controller */
  document.querySelectorAll('.media[data-demo]').forEach(win => {
    const fn = DEMOS[win.dataset.demo];
    if (!fn) return;
    win.innerHTML = `<div class="media-bar"><span class="dots"><i></i><i></i><i></i><span class="label">${win.dataset.title || ''}</span></span>
      <span class="mock">${win.dataset.mock || 'Mock demo'}</span><button class="replay" type="button" aria-label="Replay demo">↻ Replay</button></div>
      <div class="demo-body"><div class="scene" style="height:100%"></div></div>`;
    const body = win.querySelector('.demo-body'), scene = body.querySelector('.scene'), btn = win.querySelector('.replay');
    let run = null;
    const stop = () => { if (run) run.alive = false; run = null; };
    const start = () => {
      stop();
      const r = run = { alive: true };
      (async () => {
        try {
          do { await fn(scene, r); } while (!reduce && r.alive);
        } catch (e) { if (e !== STOP) console.error(e); }
      })();
    };
    btn.addEventListener('click', () => { body.classList.remove('show-rec'); btn.dataset.on = ''; start(); });
    win.addEventListener('demo:restart', start);

    // A real recording in media/ takes over, with the mock one click away.
    if (win.dataset.video) {
      const v = document.createElement('video');
      Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'metadata', className: 'rec' });
      v.setAttribute('aria-label', 'Screen recording of the product');
      if (reduce) v.controls = true;
      const src = win.dataset.video;
      v.innerHTML = `<source src="${src.replace(/\.mp4$/, '.webm')}" type="video/webm"><source src="${src}" type="video/mp4">`;
      v.addEventListener('loadedmetadata', () => {
        body.classList.add('show-rec'); stop();
        win.querySelector('.mock').textContent = 'Recording';
        const rec = h(`<button class="replay" type="button" data-on="rec">▶ Recording</button>`);
        btn.before(rec); btn.textContent = 'Mock demo';
        rec.addEventListener('click', () => { stop(); body.classList.add('show-rec'); rec.dataset.on = 'rec'; v.play().catch(() => {}); });
        btn.addEventListener('click', () => { rec.dataset.on = ''; v.pause(); });
      }, { once: true });
      body.prepend(v);
    }

    if (reduce) { start(); return; }
    new IntersectionObserver(([e]) => {
      const rec = body.classList.contains('show-rec') && body.querySelector('.rec');
      if (e.isIntersecting) { if (rec) rec.play().catch(() => {}); else if (!run) start(); }
      else { stop(); if (rec) rec.pause(); }
    }, { threshold: 0.3 }).observe(win);
  });
})();
