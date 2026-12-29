/* =========================================================
   Interactive Lab: quiz, echo simulator, fusion demo.
   Plain JavaScript + <canvas>, no libraries.
   ========================================================= */
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const COL = { ink: css('--ink'), mute: css('--mute'), line: css('--line'), line2: css('--line-2'), bg: css('--bg'), bg2: css('--bg-2'),
  coral: css('--coral'), l1: css('--l1'), l2: css('--l2'), l3: css('--l3'), card: css('--card') };
const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* Sizes a canvas for sharp drawing; returns a draw context in logical units (W wide). */
function setupCanvas(cv, W, H, pick) {
  const ctx = cv.getContext('2d');
  const fit = () => {
    const w = cv.clientWidth || W, dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (pick) { const d = pick(w); ctx.W = d[0]; ctx.H = d[1]; } else { ctx.W = W; ctx.H = H; }
    cv.width = Math.round(w * dpr); cv.height = Math.round(w * ctx.H / ctx.W * dpr);
    cv.style.height = (w * ctx.H / ctx.W) + 'px';
    ctx.setTransform(cv.width / ctx.W, 0, 0, cv.height / ctx.H, 0, 0);
    ctx.k = Math.max(1, Math.min(2.2, ctx.W / w * 0.62));   // makes text and lines readable on small screens
  };
  fit(); window.addEventListener('resize', fit);
  return ctx;
}
/* Runs a loop only while the element is on screen. */
function whenVisible(el, onChange) {
  if (!('IntersectionObserver' in window)) { onChange(true); return; }
  new IntersectionObserver(es => onChange(es[0].isIntersecting), { threshold: 0.05 }).observe(el);
}

/* ---------- Lab sub-nav highlight ---------- */
(function () {
  const links = [...document.querySelectorAll('.subnav nav a')].filter(a => a.getAttribute('href').startsWith('#'));
  if (!links.length) return;            // video pages link to other pages, nothing to highlight
  const secs = links.map(a => document.querySelector(a.getAttribute('href')));
  const on = () => {
    const y = window.scrollY + 160; let idx = 0;
    secs.forEach((s, i) => { if (s.offsetTop <= y) idx = i; });
    links.forEach((a, i) => a.classList.toggle('on', i === idx));
  };
  window.addEventListener('scroll', on, { passive: true }); on();
})();

/* =========================================================
   01 · SPOT THE SENSOR
   ========================================================= */
(function () {
  const box = document.getElementById('quiz-card');
  if (!box || typeof QUIZ === 'undefined') return;
  let order, i, score, log, answered;

  function start() { order = shuffle(QUIZ); i = 0; score = 0; log = []; show(); }

  function bar() {
    return '<div class="bar" aria-hidden="true">' + order.map((_, k) =>
      `<i class="${k < log.length ? (log[k].ok ? 'ok' : 'no') : (k === i ? 'cur' : '')}"></i>`).join('') + '</div>';
  }

  function show() {
    if (i >= order.length) return results();
    answered = false;
    const q = order[i], opts = shuffle([q.a, ...q.o]);
    box.innerHTML = `
      <div class="top"><span>Question ${i + 1} of ${order.length}</span><span>Score ${score}</span></div>
      ${bar()}
      <h3>${esc(q.t)}</h3>
      ${q.r ? `<div class="signal"><span class="lab">The robot receives</span><code>${esc(q.r)}</code></div>` : ''}
      <div class="opts">${opts.map((o, k) => `<button class="opt" type="button" data-v="${esc(o)}"><span class="key">${k + 1}</span>${esc(o)}</button>`).join('')}</div>
      <div class="feedback" aria-live="polite"></div>
      <div class="after" hidden><span class="src">${q.s ? 'Source: ' + esc(q.s) : ''}</span><button class="btn primary small" type="button" id="q-next">${i + 1 < order.length ? 'Next question' : 'See my score'} <span class="arr">→</span></button></div>`;
    box.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => pick(b)));
  }

  function pick(b) {
    if (answered) return; answered = true;
    const q = order[i], ok = b.dataset.v === q.a;
    box.querySelectorAll('.opt').forEach(x => {
      x.disabled = true;
      if (x.dataset.v === q.a) x.classList.add('ok'); else if (x !== b) x.classList.add('dim');
    });
    if (!ok) b.classList.add('no'); else score++;
    log.push({ q, ok, picked: b.dataset.v });
    const fb = box.querySelector('.feedback');
    fb.className = 'feedback show ' + (ok ? 'ok' : 'no');
    fb.innerHTML = `<b>${ok ? 'Correct!' : 'Not quite. The answer: ' + esc(q.a) + '.'}</b> ${esc(q.e)}`;
    box.querySelector('.top span:last-child').textContent = 'Score ' + score;
    box.querySelector('.bar').outerHTML = bar().replace('class="cur"', '');
    const after = box.querySelector('.after'); after.hidden = false;
    const nx = box.querySelector('#q-next'); nx.onclick = () => { i++; show(); box.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' }); };
    nx.focus({ preventScroll: true });
  }

  function results() {
    const n = order.length, pct = score / n, C = 2 * Math.PI * 64;
    const msg = pct === 1 ? 'Perfect. You think like a robot engineer.' : pct >= .75 ? 'Sensor expert!' : pct >= .5 ? 'Good going. Check the ones you missed below.' : 'Good try. Read the explanations and have another go.';
    const missed = log.filter(l => !l.ok);
    box.innerHTML = `
      <div class="result">
        <div class="score-ring">
          <svg viewBox="0 0 150 150"><circle cx="75" cy="75" r="64" fill="none" stroke="${COL.line}" stroke-width="10"/>
          <circle cx="75" cy="75" r="64" fill="none" stroke="${COL.coral}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" id="ring"/></svg>
          <div class="v"><div>${score}/${n}<small>correct</small></div></div>
        </div>
        <h3 style="margin-bottom:.4rem">${msg}</h3>
        <p class="mute">${missed.length ? 'Tap a question to see the explanation.' : 'You got every one right.'}</p>
        <div class="btns" style="justify-content:center;margin-top:1rem">
          <button class="btn primary" type="button" id="q-again">Play again</button>
          ${typeof QUIZ_NEXT !== 'undefined' ? `<a class="btn" href="${QUIZ_NEXT.href}">${QUIZ_NEXT.label} <span class="arr">→</span></a>` : '<a class="btn" href="#echo">Next: echo simulator <span class="arr">→</span></a>'}
        </div>
        ${missed.length ? `<div class="review">${missed.map(l => `<details><summary>${esc(l.q.t)}</summary><p>You chose <b>${esc(l.picked)}</b>. Answer: <b>${esc(l.q.a)}</b>. ${esc(l.q.e)}</p></details>`).join('')}</div>` : ''}
      </div>`;
    requestAnimationFrame(() => {
      const r = box.querySelector('#ring');
      r.style.transition = reduceMotion ? 'none' : 'stroke-dashoffset 1s ease-out';
      requestAnimationFrame(() => r.style.strokeDashoffset = C * (1 - pct));
    });
    box.querySelector('#q-again').onclick = start;
  }

  document.addEventListener('keydown', e => {
    if (e.target.matches('input,textarea')) return;
    const r = box.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= 4 && !answered) { const b = box.querySelectorAll('.opt')[n - 1]; if (b) b.click(); }
  });
  start();
})();

/* =========================================================
   02 · ECHO & NOISE SIMULATOR
   ========================================================= */
(function () {
  const cv = document.getElementById('echo-canvas'); if (!cv) return;
  const ctx = setupCanvas(cv, 900, 460, w => w < 640 ? [520, 520] : [900, 460]);
  let W = ctx.W, H = ctx.H;
  const $ = id => document.getElementById(id);
  const ASSUMED = 343, MAXD = 4.5, X0 = 130;
  let X1 = W - 40;
  const st = { d: 2, noise: 0.4, k: 5, temp: 20, readings: [], pulse: null, auto: false, visible: true, lastAuto: 0 };
  const xOf = m => X0 + (m / MAXD) * (X1 - X0);
  const speed = () => 331.3 + 0.606 * st.temp;

  function bind(id, key, fmt) {
    const el = $(id), out = $(id + '-o');
    const upd = () => { st[key] = +el.value; out.textContent = fmt(st[key]); draw(); stats(); };
    el.addEventListener('input', upd); upd();
  }
  bind('e-d', 'd', v => v.toFixed(2) + ' m');
  bind('e-n', 'noise', v => '±' + v.toFixed(2).replace(/0$/, '') + ' ms');
  bind('e-k', 'k', v => String(v));
  bind('e-temp', 'temp', v => v + ' °C');

  function ping() {
    if (st.pulse) return;
    const tTrue = 2 * st.d / speed();                         // seconds
    const tMeas = Math.max(0, tTrue + gauss() * st.noise / 1000);
    st.pulse = { start: performance.now(), dur: reduceMotion ? 0 : 500 + tTrue * 1000 * 45, tMeas, dMeas: ASSUMED * tMeas / 2 };
    if (reduceMotion) finish();
    else loop();
  }
  function finish() {
    const p = st.pulse; st.pulse = null;
    st.readings.push(p.dMeas); if (st.readings.length > 40) st.readings.shift();
    $('e-t').textContent = (p.tMeas * 1000).toFixed(2) + ' ms';
    stats(); draw();
  }
  function stats() {
    const r = st.readings; if (!r.length) return;
    const last = r[r.length - 1], win = r.slice(-st.k), avg = win.reduce((a, b) => a + b, 0) / win.length;
    $('e-last').textContent = last.toFixed(3) + ' m';
    $('e-avg').textContent = avg.toFixed(3) + ' m';
    const err = (avg - st.d) * 100;
    $('e-err').textContent = (err >= 0 ? '+' : '') + err.toFixed(1) + ' cm';
  }

  let raf = 0;
  function loop() {
    cancelAnimationFrame(raf);
    const tick = now => {
      if (st.pulse && now - st.pulse.start >= st.pulse.dur) finish();
      if (st.auto && !st.pulse && st.visible && now - st.lastAuto > 250) { st.lastAuto = now; ping(); }
      draw(now);
      if (st.pulse || (st.auto && st.visible)) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }

  function draw(now = performance.now()) {
    W = ctx.W; H = ctx.H; X1 = W - 40;
    ctx.clearRect(0, 0, W, H);
    // --- scene (top) ---
    const gy = 150;
    ctx.strokeStyle = COL.line2; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(30, gy); ctx.lineTo(W - 20, gy); ctx.stroke();
    ctx.font = '500 12px Inter, sans-serif'; ctx.fillStyle = COL.mute; ctx.textAlign = 'center';
    ctx.font = `500 ${W < 700 ? 15 : 12}px Inter, sans-serif`;
    for (let m = 0; m <= 4; m++) { const x = xOf(m); ctx.fillRect(x, gy, 1, 6); ctx.fillText(m + (W < 700 ? '' : ' m'), x, gy + 22); }
    // sensor (same look as the Video 2 diagram)
    ctx.fillStyle = COL.card; roundRect(40, gy - 82, 66, 72, 12); ctx.fill();
    ctx.strokeStyle = COL.l2; ctx.lineWidth = 3;
    [gy - 63, gy - 30].forEach(y => { ctx.beginPath(); ctx.arc(73, y, 12, 0, 7); ctx.stroke(); });
    ctx.fillStyle = COL.mute; ctx.textAlign = 'center'; ctx.font = `500 ${W < 700 ? 15 : 13}px Inter, sans-serif`;
    ctx.fillText('sensor', 73, gy - 92);
    // wall
    const wx = xOf(st.d);
    ctx.fillStyle = COL.card; ctx.fillRect(wx, 30, 26, gy - 30);
    ctx.strokeStyle = COL.coral; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(wx, 30); ctx.lineTo(wx, gy); ctx.stroke();
    ctx.fillStyle = COL.ink; ctx.textAlign = wx > W - 120 ? 'right' : 'left'; ctx.font = `500 ${W < 700 ? 16 : 13}px Inter, sans-serif`;
    const lx = wx > W - 120 ? wx - 10 : wx + 34;
    ctx.fillText('wall', lx, 50);
    ctx.fillStyle = COL.mute; ctx.fillText(st.d.toFixed(2) + ' m', lx, 70);
    // pulse
    const sx = 112, sy = gy - 46;
    if (st.pulse) {
      const f = Math.min(1, (now - st.pulse.start) / st.pulse.dur);
      const out = f < .5, pos = out ? f * 2 : 2 - f * 2, x = sx + (wx - sx) * pos;
      for (let k = 0; k < 3; k++) {
        ctx.strokeStyle = COL.l2; ctx.globalAlpha = 1 - k * .3; ctx.lineWidth = 3 - k * .6;
        ctx.beginPath();
        const r = 16 + k * 9, a0 = out ? -0.7 : Math.PI - 0.7, xx = x + (out ? -k * 10 : k * 10);
        ctx.arc(xx - (out ? r : -r), sy, r, a0, a0 + 1.4); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = COL.mute; ctx.textAlign = 'center'; ctx.font = `500 ${W < 700 ? 15 : 13}px Inter, sans-serif`;
      ctx.fillText(out ? 'pulse out →' : '← echo back', (sx + wx) / 2, 24);
    }
    // --- chart (bottom) ---
    const cx0 = 80, cx1 = W - 30, cy0 = 205, cy1 = H - 30;
    ctx.fillStyle = COL.bg2; ctx.fillRect(cx0, cy0, cx1 - cx0, cy1 - cy0);
    const r = st.readings;
    const sigmaD = ASSUMED * st.noise / 1000 / 2;          // noise expressed in metres
    const span = Math.max(0.12, sigmaD * 3 + Math.abs(st.d * (ASSUMED / speed() - 1)) * 1.4 + 0.03);
    const lo = st.d - span, hi = st.d + span;
    const yOf = v => cy1 - (Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo) * (cy1 - cy0);
    const xI = k => cx0 + 16 + (k / 39) * (cx1 - cx0 - 32);
    const sm = W < 700;
    ctx.fillStyle = COL.mute; ctx.textAlign = 'right'; ctx.font = `500 ${sm ? 14 : 11}px Inter, sans-serif`;
    [lo, st.d, hi].forEach(v => ctx.fillText(v.toFixed(2), cx0 - 8, yOf(v) + 4));
    ctx.save(); ctx.translate(18, (cy0 + cy1) / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.fillText('reading (m)', 0, 0); ctx.restore();
    // truth
    ctx.setLineDash([6, 6]); ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(cx0, yOf(st.d)); ctx.lineTo(cx1, yOf(st.d)); ctx.stroke(); ctx.setLineDash([]);
    if (!r.length) {
      ctx.fillStyle = COL.mute; ctx.textAlign = 'center'; ctx.font = `500 ${sm ? 18 : 14}px Inter, sans-serif`;
      ctx.fillText('Press Ping to take a reading', (cx0 + cx1) / 2, (cy0 + cy1) / 2 + 26);
      return;
    }
    // rolling average line
    ctx.strokeStyle = COL.coral; ctx.lineWidth = 3; ctx.beginPath();
    r.forEach((_, k) => { const w = r.slice(Math.max(0, k - st.k + 1), k + 1), a = w.reduce((p, q) => p + q, 0) / w.length; k ? ctx.lineTo(xI(k), yOf(a)) : ctx.moveTo(xI(k), yOf(a)); });
    ctx.stroke();
    // readings
    r.forEach((v, k) => { ctx.fillStyle = COL.l2; ctx.globalAlpha = k === r.length - 1 ? 1 : .75; ctx.beginPath(); ctx.arc(xI(k), yOf(v), (k === r.length - 1 ? 6 : 4) * (sm ? 1.3 : 1), 0, 7); ctx.fill(); });
    ctx.globalAlpha = 1;
  }
  function roundRect(x, y, w, h, rr) { ctx.beginPath(); ctx.moveTo(x + rr, y); ctx.arcTo(x + w, y, x + w, y + h, rr); ctx.arcTo(x + w, y + h, x, y + h, rr); ctx.arcTo(x, y + h, x, y, rr); ctx.arcTo(x, y, x + w, y, rr); ctx.closePath(); }

  $('e-ping').addEventListener('click', ping);
  $('e-auto').addEventListener('click', e => {
    st.auto = !st.auto; e.currentTarget.setAttribute('aria-pressed', st.auto);
    e.currentTarget.textContent = st.auto ? 'Stop auto-ping' : 'Auto-ping';
    if (st.auto) loop();
  });
  $('e-clear').addEventListener('click', () => { st.readings = []; ['e-t', 'e-last', 'e-avg', 'e-err'].forEach(id => $(id).textContent = '–'); draw(); });
  whenVisible(cv, v => { st.visible = v; if (v && st.auto) loop(); });
  window.addEventListener('resize', () => draw());
  draw();
})();

/* =========================================================
   03 · SENSOR FUSION (IMU + GPS)
   ========================================================= */
(function () {
  const cv = document.getElementById('fusion-canvas'); if (!cv) return;
  const W = 900, H = 480, ctx = setupCanvas(cv, W, H);
  const $ = id => document.getElementById(id);
  const WX = 30, WY = 16, sc = W / WX;                 // world is 30 m × 16 m
  const px = p => [p[0] * sc, H - p[1] * sc];
  const LAP = 26, DT = 1 / 60, GPS_DT = 0.5, TRAIL = 9;  // seconds
  const show = { truth: true, imu: true, gps: true, fused: true };
  const cfg = { gpsSigma: 1.5, drift: 0.5, trust: 0.2, auto: true };
  let s, running = !reduceMotion, visible = true, raf = 0, last = 0;

  const truePos = t => { const w = 2 * Math.PI / LAP; return [15 + 11 * Math.sin(w * t), 8 + 5.2 * Math.sin(2 * w * t)]; };
  const trueVel = t => { const w = 2 * Math.PI / LAP; return [11 * w * Math.cos(w * t), 10.4 * w * Math.cos(2 * w * t)]; };

  function reset() {
    const p = truePos(0);
    s = { t: 0, imu: [...p], fus: [...p], show: [...p], off: [0, 0], bias: [0, 0], gpsT: 0, tunnel: 0, lap: 0,
      // Kalman state per axis: x = [position, IMU bias], with 2×2 covariance
      X: [[p[0], 0], [p[1], 0]], P: [[[0.5, 0], [0, 0.05]], [[0.5, 0], [0, 0.05]]],
      tr: { truth: [], imu: [], fus: [] }, gps: [], err: { imu: { s: 0, w: 0 }, gps: { s: 0, w: 0 }, fus: { s: 0, w: 0 } }, K: 0 };
  }
  reset();

  function step() {
    s.t += DT;
    const tp = truePos(s.t), tv = trueVel(s.t);
    // new lap: re-zero the IMU-only estimate so the drift can be seen again
    const lap = Math.floor(s.t / LAP);
    if (lap !== s.lap) { s.lap = lap; s.imu = [...tp]; s.tr.imu = []; }
    const q = 0.02 + cfg.drift * 0.2, qb = q * 0.09;          // how fast the IMU bias wanders
    for (let k = 0; k < 2; k++) {
      // IMU reading = true velocity + slowly wandering bias + noise
      s.bias[k] = s.bias[k] * 0.999 + gauss() * qb;
      const vm = tv[k] + s.bias[k] + gauss() * 0.15;
      s.imu[k] += vm * DT;                                    // IMU only: dead reckoning
      // Kalman predict: move with the IMU, minus the bias we have learned so far
      const X = s.X[k], P = s.P[k];
      X[0] += (vm - (cfg.auto ? X[1] : 0)) * DT;
      const a = P[0][0] - DT * (P[1][0] + P[0][1]) + DT * DT * P[1][1] + (0.15 * DT) ** 2 + 1e-5;
      const b = P[0][1] - DT * P[1][1], d = P[1][1] + qb * qb;
      s.P[k] = [[a, b], [b, d]];
    }
    // GPS every 0.5 s unless in the tunnel
    if (s.tunnel > 0) s.tunnel -= DT;
    s.gpsT += DT;
    if (s.gpsT >= GPS_DT) {
      s.gpsT = 0;
      if (s.tunnel <= 0) {
        const z = [tp[0] + gauss() * cfg.gpsSigma, tp[1] + gauss() * cfg.gpsSigma], R = cfg.gpsSigma ** 2;
        s.gps.push({ p: z, t: s.t }); if (s.gps.length > 24) s.gps.shift();
        for (let k = 0; k < 2; k++) {
          const X = s.X[k], P = s.P[k], y = z[k] - X[0];
          let K0, K1;
          if (cfg.auto) { const S = P[0][0] + R; K0 = P[0][0] / S; K1 = P[1][0] / S; }
          else { K0 = cfg.trust; K1 = 0; }
          X[0] += K0 * y; X[1] += K1 * y;
          s.off[k] -= K0 * y;                                 // keeps the drawn line smooth
          s.P[k] = [[(1 - K0) * P[0][0], (1 - K0) * P[0][1]], [P[1][0] - K1 * P[0][0], P[1][1] - K1 * P[0][1]]];
          if (k === 0) s.K = K0;
        }
        pushErr('gps', Math.hypot(z[0] - tp[0], z[1] - tp[1]));
      }
    }
    s.fus = [s.X[0][0], s.X[1][0]];
    for (let k = 0; k < 2; k++) { s.off[k] *= 0.88; s.show[k] = s.fus[k] + s.off[k]; }
    pushErr('imu', Math.hypot(s.imu[0] - tp[0], s.imu[1] - tp[1]));
    pushErr('fus', Math.hypot(s.fus[0] - tp[0], s.fus[1] - tp[1]));
    const keep = TRAIL / DT;
    s.tr.truth.push(tp); s.tr.imu.push([...s.imu]); s.tr.fus.push([...s.show]);
    Object.values(s.tr).forEach(a => { while (a.length > keep) a.shift(); });
  }
  // error = root-mean-square over roughly the last minute
  function pushErr(k, v) { const e = s.err[k], a = (k === 'gps' ? GPS_DT : DT) / 60; e.s = e.s * (1 - a) + v * v * a; e.w = e.w * (1 - a) + a; }
  const rms = e => e.w ? Math.sqrt(e.s / e.w) : NaN;

  function line(pts, color, width, dash) {
    if (pts.length < 2) return;
    ctx.strokeStyle = color; ctx.lineWidth = width * ctx.k; ctx.setLineDash((dash || []).map(d => d * ctx.k));
    ctx.beginPath(); pts.forEach((p, i) => { const [x, y] = px(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.setLineDash([]);
  }
  function dot(p, color, r) { const [x, y] = px(p); ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r * ctx.k, 0, 7); ctx.fill(); }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    // grid
    ctx.strokeStyle = COL.line; ctx.lineWidth = 1;
    for (let x = 0; x <= WX; x += 2) { ctx.globalAlpha = x % 10 ? .35 : .8; ctx.beginPath(); ctx.moveTo(x * sc, 0); ctx.lineTo(x * sc, H); ctx.stroke(); }
    for (let y = 0; y <= WY; y += 2) { ctx.globalAlpha = y % 10 ? .35 : .8; ctx.beginPath(); ctx.moveTo(0, H - y * sc); ctx.lineTo(W, H - y * sc); ctx.stroke(); }
    ctx.globalAlpha = 1;
    ctx.fillStyle = COL.mute; ctx.font = `500 ${11 * ctx.k}px Inter, sans-serif`; ctx.textAlign = 'left';
    ctx.fillText('2 m grid', 10, H - 10);
    // full planned route, faint
    if (show.truth) { const route = []; for (let t = 0; t <= LAP; t += .2) route.push(truePos(t)); line(route, COL.line2, 1, [3, 6]); }
    // tunnel overlay
    if (s.tunnel > 0) {
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = COL.ink; ctx.font = `600 ${15 * ctx.k}px Inter, sans-serif`; ctx.textAlign = 'center';
      ctx.fillText('In the tunnel: no GPS for ' + s.tunnel.toFixed(1) + ' s', W / 2, 20 + 14 * ctx.k);
    }
    if (show.gps) s.gps.forEach((g, i) => { ctx.globalAlpha = .25 + .75 * (i / s.gps.length); dot(g.p, COL.l2, 5); }); ctx.globalAlpha = 1;
    if (show.truth) line(s.tr.truth, COL.ink, 2, [6, 5]);
    if (show.imu) { line(s.tr.imu, COL.l1, 2.5); dot(s.imu, COL.l1, 6); }
    if (show.fused) { line(s.tr.fus, COL.coral, 3.5); dot(s.show, COL.coral, 8); }
    if (show.truth) { const tp = truePos(s.t), [x, y] = px(tp); ctx.strokeStyle = COL.ink; ctx.lineWidth = 2.5 * ctx.k; ctx.beginPath(); ctx.arc(x, y, 11 * ctx.k, 0, 7); ctx.stroke(); ctx.fillStyle = COL.ink; ctx.beginPath(); ctx.arc(x, y, 3 * ctx.k, 0, 7); ctx.fill(); }
    if (!running) {
      ctx.fillStyle = 'rgba(26,23,20,.55)'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = COL.ink; ctx.font = `600 ${18 * ctx.k}px Inter, sans-serif`; ctx.textAlign = 'center'; ctx.fillText('Paused · press Play', W / 2, H / 2);
    }
  }
  function readouts() {
    const f = v => isNaN(v) ? '–' : v.toFixed(2) + ' m';
    $('f-e-imu').textContent = f(rms(s.err.imu));
    $('f-e-gps').textContent = f(rms(s.err.gps));
    $('f-e-fus').textContent = f(rms(s.err.fus));
    $('f-k').textContent = s.tunnel > 0 ? 'no GPS' : s.K.toFixed(2);
  }
  function loop(now) {
    if (!running || !visible) { raf = 0; return; }
    const steps = last ? Math.min(6, Math.round((now - last) / (1000 * DT))) : 1;
    last = now;
    for (let k = 0; k < Math.max(1, steps); k++) step();
    draw(); readouts();
    raf = requestAnimationFrame(loop);
  }
  const kick = () => { if (!raf && running && visible) { last = 0; raf = requestAnimationFrame(loop); } };

  // controls
  const playBtn = $('f-play');
  const setPlay = () => { playBtn.textContent = running ? 'Pause' : 'Play'; };
  playBtn.addEventListener('click', () => { running = !running; setPlay(); draw(); kick(); });
  $('f-reset').addEventListener('click', () => { reset(); warm(); draw(); readouts(); });
  $('f-tunnel').addEventListener('click', () => { s.tunnel = 5; if (!running) { running = true; setPlay(); kick(); } });
  document.querySelectorAll('[data-show]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.show; show[k] = !show[k]; b.setAttribute('aria-pressed', show[k]); draw();
  }));
  const gn = $('f-gn'), dr = $('f-dr'), tr = $('f-tr'), au = $('f-auto');
  gn.addEventListener('input', () => { cfg.gpsSigma = +gn.value; $('f-gn-o').textContent = (+gn.value).toFixed(1) + ' m'; });
  dr.addEventListener('input', () => { cfg.drift = +dr.value; $('f-dr-o').textContent = cfg.drift < .2 ? 'low' : cfg.drift < .7 ? 'medium' : 'high'; });
  tr.addEventListener('input', () => { cfg.trust = +tr.value; $('f-tr-o').textContent = cfg.trust.toFixed(2); });
  au.addEventListener('change', () => { cfg.auto = au.checked; tr.disabled = cfg.auto; $('f-tr-o').textContent = cfg.auto ? 'auto' : cfg.trust.toFixed(2); });

  whenVisible(cv, v => { visible = v; kick(); });
  window.addEventListener('resize', draw);
  setPlay();
  function warm() { for (let k = 0; k < 1500; k++) step(); }   // ~25 s head start so the filter has settled
  warm();
  draw(); readouts(); kick();
})();
