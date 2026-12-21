/* =========================================================
   Shared script for every page.
   Plain JavaScript, no libraries, works from file:// offline.
   ========================================================= */
document.documentElement.classList.remove('no-js');

/* ---------- Navigation + footer ---------- */
(function () {
  const here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const isVideo = /^video[123]\.html$/.test(here);
  const links = [
    ['index.html', 'Home'],
    ['gallery.html', 'Videos'],
    ['interactive.html', 'Interactive Lab'],
    ['reflection.html', 'Reflection']
  ];
  const cur = (href) => (href === here || (href === 'gallery.html' && isVideo)) ? ' aria-current="page"' : '';
  const nav = `
  <a class="skip" href="#main">Skip to content</a>
  <header class="site-nav">
    <div class="wrap">
      <a class="brand" href="index.html"><span class="dot" aria-hidden="true"></span>Can a Robot Know Anything?</a>
      <button class="nav-btn menu-toggle" aria-expanded="false" aria-controls="nav-links">Menu</button>
      <ul class="nav-links" id="nav-links">
        ${links.map(([h, t]) => `<li><a href="${h}"${cur(h)}>${t}</a></li>`).join('')}
        <li><button class="nav-btn" data-open-glossary type="button"><span aria-hidden="true">Aa</span> Glossary</button></li>
      </ul>
    </div>
  </header>`;
  document.body.insertAdjacentHTML('afterbegin', nav);

  const foot = `
  <footer class="site-foot">
    <div class="wrap">
      <div>
        <a class="brand" href="index.html"><span class="dot" aria-hidden="true"></span>Can a Robot Know Anything?</a>
        <p style="margin:.8rem 0 0">CSC4702 Robotic System Development · Semester I 2026/2027 · Group 2</p>
      </div>
      <nav aria-label="Footer">
        ${links.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}
        <a href="video1.html">Video 1</a><a href="video2.html">Video 2</a><a href="video3.html">Video 3</a>
      </nav>
    </div>
  </footer>`;
  document.body.insertAdjacentHTML('beforeend', foot);

  const toggle = document.querySelector('.menu-toggle');
  const list = document.getElementById('nav-links');
  toggle.addEventListener('click', () => {
    const open = list.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
    toggle.textContent = open ? 'Close' : 'Menu';
  });
})();

/* ---------- "Bit", the mascot robot ----------
   The same robot appears on every page and gains parts as the level rises:
   1 = light sensor on its antenna, 2 = ultrasonic "eyes", 3 = LiDAR + fusion graph. */
function bitSVG(level) {
  level = +level || 1;
  const C = { 1: '#FFC24B', 2: '#5CC8B8', 3: '#B79CFF', 0: '#FF6B4A' }[level] || '#FF6B4A';
  const cream = '#F3EDE2', dark = '#1A1714', mid = '#2E2822';
  let top, eyes, chest, extra = '';
  if (level === 3) {
    top = `<rect x="78" y="22" width="44" height="16" rx="6" fill="${mid}" stroke="${C}" stroke-width="2.5"/>
           <g class="spin"><line x1="100" y1="30" x2="100" y2="6" stroke="${C}" stroke-width="2" stroke-linecap="round" opacity=".8"/></g>
           <rect x="94" y="36" width="12" height="6" fill="${mid}"/>`;
    eyes = `<g class="blink"><rect x="70" y="78" width="24" height="9" rx="4.5" fill="${C}"/><rect x="106" y="78" width="24" height="9" rx="4.5" fill="${C}"/></g>
            <path d="M66 106 C80 106 86 92 100 92 C114 92 120 106 134 106" fill="none" stroke="${C}" stroke-width="2" opacity=".55"/>`;
    chest = `<rect x="80" y="154" width="40" height="26" rx="6" fill="${dark}"/>
             <polyline points="84,174 92,166 99,170 107,160 116,163" fill="none" stroke="${C}" stroke-width="2" stroke-linejoin="round"/>`;
  } else if (level === 2) {
    top = `<line x1="100" y1="40" x2="100" y2="22" stroke="${cream}" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="18" r="6" fill="${C}"/>`;
    eyes = `<g><circle cx="80" cy="85" r="15" fill="${mid}" stroke="${C}" stroke-width="3"/><circle cx="80" cy="85" r="8" fill="none" stroke="${C}" stroke-width="1.5" stroke-dasharray="2 2.5"/>
            <circle cx="120" cy="85" r="15" fill="${mid}" stroke="${C}" stroke-width="3"/><circle cx="120" cy="85" r="8" fill="none" stroke="${C}" stroke-width="1.5" stroke-dasharray="2 2.5"/></g>`;
    chest = `<rect x="76" y="156" width="48" height="22" rx="6" fill="${dark}"/><text x="100" y="172" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="11" fill="${C}">4.1 m</text>`;
    extra = `<g fill="none" stroke="${C}" stroke-width="3" stroke-linecap="round">
               <path class="wave" d="M168 70 Q178 85 168 100"/><path class="wave w2" d="M176 62 Q190 85 176 108"/><path class="wave w3" d="M184 54 Q202 85 184 116"/></g>`;
  } else {
    top = `<line x1="100" y1="40" x2="100" y2="24" stroke="${cream}" stroke-width="4" stroke-linecap="round"/>
           <circle class="glow" cx="100" cy="16" r="15" fill="${C}" opacity=".25"/><circle cx="100" cy="16" r="8" fill="${C}"/>`;
    eyes = `<g class="blink"><circle cx="82" cy="84" r="11" fill="${C}"/><circle cx="118" cy="84" r="11" fill="${C}"/>
            <circle cx="86" cy="80" r="3.5" fill="${cream}"/><circle cx="122" cy="80" r="3.5" fill="${cream}"/></g>
            <path d="M90 101 Q100 108 110 101" fill="none" stroke="${C}" stroke-width="3" stroke-linecap="round"/>`;
    chest = `<circle cx="100" cy="167" r="11" fill="${C}"/><circle cx="100" cy="167" r="4.5" fill="${cream}"/>`;
    extra = `<circle cx="64" cy="102" r="5" fill="#FF6B4A" opacity=".45"/><circle cx="136" cy="102" r="5" fill="#FF6B4A" opacity=".45"/>`;
  }
  return `<svg viewBox="0 0 200 220" role="img" aria-label="Bit the robot, level ${level}">
    <ellipse cx="100" cy="212" rx="56" ry="6" fill="#000" opacity=".35"/>
    ${top}
    <rect x="30" y="70" width="12" height="30" rx="5" fill="${C}"/><rect x="158" y="70" width="12" height="30" rx="5" fill="${C}"/>
    <rect x="38" y="40" width="124" height="92" rx="30" fill="${cream}"/>
    <rect x="52" y="56" width="96" height="60" rx="20" fill="${dark}"/>
    ${eyes}
    <rect x="90" y="130" width="20" height="10" fill="#CFC4B3"/>
    <path d="M58 152 L40 180" stroke="${cream}" stroke-width="11" stroke-linecap="round"/>
    <path d="M142 152 L160 180" stroke="${cream}" stroke-width="11" stroke-linecap="round"/>
    <rect x="56" y="138" width="88" height="64" rx="24" fill="${cream}"/>
    ${chest}${extra}
  </svg>`;
}
document.querySelectorAll('.bit').forEach(el => { el.innerHTML = bitSVG(el.dataset.bit || el.closest('[data-level]')?.dataset.level || 0); });

/* ---------- Glossary ---------- */
const GLOSSARY = {
  sensor: ['Sensor', 'A device that maps something about the world (light, sound, heat, distance) to a measurement the robot can use.', 'Penderia / sensor'],
  transduction: ['Transduction', 'Converting energy from one form into another, for example light into an electrical signal. Every sensor works this way.', 'Transduksi'],
  transducer: ['Transducer', 'Another name for a sensor: the part that does the energy conversion.', 'Transduser'],
  photoresistor: ['Photoresistor', 'A light sensor whose resistance drops as more light falls on it, so more current flows.', 'Perintang foto'],
  photovoltaic: ['Photovoltaic cell', 'A light sensor that turns light (for example sunlight) directly into electrical energy. Used in solar robots.', 'Sel fotovolta'],
  ultrasonic: ['Ultrasonic sensor', 'Sends out a sound pulse too high for humans to hear and times how long the echo takes to come back.', 'Penderia ultrasonik'],
  tof: ['Time of flight', 'How long a signal takes to travel to an object and back. Distance = speed × time ÷ 2.', 'Masa penerbangan'],
  noise: ['Noise', 'Random wobble in a measurement. Two readings of the same wall are never exactly the same.', 'Hingar'],
  bias: ['Bias', 'A steady, one-sided error (for example assuming the wrong speed of sound). Averaging does not remove it.', 'Pincang / ralat sistematik'],
  average: ['Averaging', 'Adding several readings and dividing by how many. Random noise partly cancels out, so the average is steadier.', 'Purata'],
  exteroceptive: ['Exteroceptive sensor', 'An external sensor: it measures the world around the robot (camera, microphone, LiDAR).', 'Penderia luaran'],
  proprioceptive: ['Proprioceptive sensor', 'An internal sensor: it measures the robot itself, like how it is moving or tilting (IMU, encoders).', 'Penderia dalaman'],
  imu: ['IMU', 'Inertial Measurement Unit: 3 accelerometers, 3 gyroscopes and sometimes 3 magnetometers. Measures acceleration, rotation rate and orientation.', 'Unit Pengukuran Inersia'],
  deadreckoning: ['Dead reckoning', 'Working out where you are from how far and which way you have moved since your last known position. Small errors build up (drift).', 'Navigasi anggaran'],
  drift: ['Drift', 'Error that keeps growing over time, as small mistakes add up when an IMU is integrated.', 'Hanyutan'],
  gps: ['GPS / GNSS', 'Satellite positioning. Gives an absolute position that does not drift, but each reading is a bit jumpy.', 'Sistem Kedudukan Sejagat'],
  lidar: ['LiDAR', 'Light Detection and Ranging. Measures distance with laser light, building a 3D point cloud.', 'LiDAR'],
  pointcloud: ['Point cloud', 'A set of 3D points (X, Y, Z) that together describe the shape of the surroundings.', 'Awan titik'],
  pose: ['Pose', 'A robot’s position and orientation together.', 'Pose (kedudukan + orientasi)'],
  fusion: ['Sensor fusion', 'Combining data from several sensors into one estimate that is more accurate than any single sensor.', 'Gabungan penderia'],
  kalman: ['Kalman filter', 'A fusion method that weighs each new measurement by how much it can be trusted, then updates its best guess and its uncertainty.', 'Penapis Kalman'],
  particle: ['Particle filter', 'A fusion method that tracks many possible guesses (particles) at once and keeps the ones that match the measurements.', 'Penapis zarah'],
  variance: ['Variance (σ²)', 'How spread out a sensor’s readings are. A smaller variance means a more trustworthy sensor.', 'Varians'],
  thermistor: ['Thermistor', 'A temperature sensor whose resistance changes with temperature.', 'Termistor'],
  tactile: ['Tactile sensor', 'A touch sensor that lets a robot feel contact and force.', 'Penderia sentuhan'],
  hardproblem: ['Hard problem of consciousness', 'Chalmers (1995): even if we explain every step of how a signal is processed, why does it feel like anything? Explaining the mechanism is not the same as explaining experience.', 'Masalah sukar kesedaran']
};
(function () {
  let tip = null, owner = null, pinned = false;
  const close = () => { if (tip) tip.remove(); if (owner) owner.setAttribute('aria-expanded', 'false'); tip = owner = null; pinned = false; };
  const open = (el) => {
    close();
    const g = GLOSSARY[el.dataset.term]; if (!g) return;
    owner = el; el.setAttribute('aria-expanded', 'true');
    tip = document.createElement('div'); tip.className = 'tip'; tip.setAttribute('role', 'tooltip'); tip.id = 'tip';
    tip.innerHTML = `<b>${g[0]}</b>${g[1]}<span class="bm">BM: ${g[2]}</span>`;
    document.body.appendChild(tip); el.setAttribute('aria-describedby', 'tip');
    const r = el.getBoundingClientRect(), t = tip.getBoundingClientRect();
    let left = r.left + window.scrollX + r.width / 2 - t.width / 2;
    left = Math.max(12, Math.min(left, document.documentElement.clientWidth - t.width - 12));
    let top = r.top + window.scrollY - t.height - 10;
    if (r.top - t.height - 10 < 70) top = r.bottom + window.scrollY + 10;
    tip.style.left = left + 'px'; tip.style.top = top + 'px';
  };
  document.querySelectorAll('.term').forEach(el => {
    el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button'); el.setAttribute('aria-expanded', 'false');
    const toggle = () => { if (owner === el && pinned) close(); else { if (owner !== el) open(el); pinned = true; } };
    el.addEventListener('click', e => { e.stopPropagation(); toggle(); });
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    if (matchMedia('(hover:hover)').matches) {
      el.addEventListener('mouseenter', () => { if (!pinned) open(el); });
      el.addEventListener('mouseleave', () => setTimeout(() => { if (owner === el && !pinned) close(); }, 80));
    }
  });
  document.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { close(); closeDrawer(); } });
  window.addEventListener('resize', close);

  // Drawer with every term
  const keys = Object.keys(GLOSSARY).sort((a, b) => GLOSSARY[a][0].localeCompare(GLOSSARY[b][0]));
  document.body.insertAdjacentHTML('beforeend', `
  <div class="drawer" id="glossary" role="dialog" aria-modal="true" aria-labelledby="gl-title">
    <div class="scrim" data-close></div>
    <div class="panel">
      <header><h2 id="gl-title">Glossary</h2><button class="icon-btn" data-close aria-label="Close glossary">×</button></header>
      <div class="search"><input type="search" placeholder="Search terms…" aria-label="Search glossary">
        <label class="langs"><input type="checkbox" checked> Show Bahasa Melayu terms</label></div>
      <dl>${keys.map(k => `<div data-k="${k}"><dt>${GLOSSARY[k][0]}<span class="bmterm">${GLOSSARY[k][2]}</span></dt><dd>${GLOSSARY[k][1]}</dd></div>`).join('')}</dl>
    </div>
  </div>`);
  const dr = document.getElementById('glossary');
  let lastFocus = null;
  window.closeDrawer = () => { if (!dr.classList.contains('open')) return; dr.classList.remove('open'); document.body.style.overflow = ''; lastFocus && lastFocus.focus(); };
  document.querySelectorAll('[data-open-glossary]').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation(); lastFocus = b; dr.classList.add('open'); document.body.style.overflow = 'hidden'; dr.querySelector('input[type=search]').focus();
  }));
  dr.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closeDrawer));
  dr.addEventListener('click', e => e.stopPropagation());
  dr.querySelector('input[type=search]').addEventListener('input', e => {
    const q = e.target.value.trim().toLowerCase();
    dr.querySelectorAll('[data-k]').forEach(d => { d.hidden = q && !d.textContent.toLowerCase().includes(q); });
  });
  dr.querySelector('.langs input').addEventListener('change', e => dr.querySelectorAll('.bmterm').forEach(s => s.hidden = !e.target.checked));
})();

/* ---------- Scroll reveal ---------- */
(function () {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach(e => io.observe(e));
})();

/* ---------- Video pages: show a "coming soon" poster until the MP4 exists ---------- */
const fmt = s => isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0') : '';
document.querySelectorAll('.player').forEach(p => {
  const v = p.querySelector('video'), dur = document.querySelector('[data-duration]');
  v.addEventListener('error', () => { p.classList.add('missing'); if (dur) dur.textContent = 'Coming soon'; });
  v.addEventListener('loadedmetadata', () => { p.classList.remove('missing'); if (dur) dur.textContent = fmt(v.duration); });
  if (v.error) p.classList.add('missing');
});

/* Gallery: read each video's real length, or say "Coming soon" */
document.querySelectorAll('[data-dur-src]').forEach(el => {
  const v = document.createElement('video');
  v.preload = 'metadata'; v.muted = true;
  v.addEventListener('loadedmetadata', () => { el.textContent = fmt(v.duration); });
  v.addEventListener('error', () => { el.textContent = 'Coming soon'; });
  v.src = el.dataset.durSrc;
});

/* ---------- Mini challenges ---------- */
document.querySelectorAll('.challenge').forEach(ch => {
  const fb = ch.querySelector('.feedback');
  const say = (ok, html) => { fb.className = 'feedback show ' + (ok ? 'ok' : 'no'); fb.innerHTML = html; };

  if (ch.dataset.type === 'choice') {
    const opts = ch.querySelectorAll('.opt');
    opts.forEach(b => b.addEventListener('click', () => {
      const ok = b.hasAttribute('data-correct');
      opts.forEach(x => { x.disabled = true; if (x.hasAttribute('data-correct')) x.classList.add('ok'); else if (x !== b) x.classList.add('dim'); });
      if (!ok) b.classList.add('no');
      say(ok, (ok ? '<b>Yes!</b> ' : '<b>Not quite.</b> ') + ch.dataset.explain + ' <button class="btn small ghost" type="button" data-retry style="margin-left:.4rem">Try again</button>');
      fb.querySelector('[data-retry]').onclick = () => { opts.forEach(x => { x.disabled = false; x.className = 'opt'; }); fb.className = 'feedback'; };
    }));
  }

  if (ch.dataset.type === 'number') {
    const input = ch.querySelector('input'), ans = +ch.dataset.answer, tol = +ch.dataset.tol;
    const check = () => {
      const val = parseFloat(String(input.value).replace(',', '.'));
      if (isNaN(val)) { say(false, 'Type a number first.'); return; }
      const ok = Math.abs(val - ans) <= tol;
      say(ok, (ok ? '<b>Correct!</b> ' : `<b>Not yet.</b> You said ${val}. `) + (ok ? ch.dataset.ok : ch.dataset.no));
    };
    ch.querySelector('[data-check]').addEventListener('click', check);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
    const hb = ch.querySelector('[data-hint]'), hint = ch.querySelector('.hint-box');
    if (hb) hb.addEventListener('click', () => { hint.classList.toggle('show'); hb.textContent = hint.classList.contains('show') ? 'Hide hint' : 'Show hint'; });
  }
});
