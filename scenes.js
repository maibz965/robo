/* =========================================================
   Illustrations: flat, colourful scenes drawn as SVG.
   A small rover carries the real sensors from the course
   (light sensor, ultrasonic, LiDAR, GPS antenna, IMU inside).
   Animation uses CSS classes from style.css (tw, pulse, dash, float…),
   which switch off when the viewer prefers reduced motion.
   ========================================================= */
const K = { sky1: '#13163b', sky2: '#2a2f86', far: '#252a7a', mid: '#30298a', ground: '#1e1a58', edge: '#3d33a0',
  white: '#eef0ff', orange: '#ff8a3d', yellow: '#ffc93c', teal: '#3ee6c4', pink: '#ff6b8b', purple: '#b18cff',
  navy: '#2b3088', dark: '#1b1745', mute: '#9ca2dd', ink: '#ffffff' };
const F = 'font-family="Inter,system-ui,sans-serif"', FR = 'font-family="Nunito,Inter,system-ui,sans-serif"';
let uid = 0;

/* tiny seeded random so the stars land in the same place every time */
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function stars(n, w, h, seed) {
  const r = rnd(seed); let out = '';
  for (let i = 0; i < n; i++) out += `<circle class="tw" cx="${(r() * w).toFixed(1)}" cy="${(r() * h).toFixed(1)}" r="${(r() * 1.6 + .5).toFixed(1)}" fill="#fff" opacity=".7"/>`;
  return out;
}
function sky(w, h, id) {
  return `<defs><linearGradient id="sky${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${K.sky1}"/><stop offset="1" stop-color="${K.sky2}"/></linearGradient></defs>
  <rect width="${w}" height="${h}" fill="url(#sky${id})"/>`;
}
function tag(x, y, text, color, lx, ly, size = 16) {
  const w = text.length * size * .56 + 26, h = size + 16;
  const cx = Math.max(x, Math.min(lx, x + w)), cy = ly < y ? y : y + h;
  return `<g><line x1="${lx}" y1="${ly}" x2="${cx}" y2="${cy}" stroke="${color}" stroke-width="2"/>
    <circle cx="${lx}" cy="${ly}" r="4.5" fill="${color}"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="#222760" stroke="${color}" stroke-width="2"/>
    <text x="${x + w / 2}" y="${y + h / 2 + size * .36}" ${F} font-size="${size}" font-weight="700" fill="#fff" text-anchor="middle">${text}</text></g>`;
}
function text(x, y, t, c = K.ink, size = 16, w = 700, a = 'middle', font = F) {
  return `<text x="${x}" y="${y}" ${font} font-size="${size}" font-weight="${w}" fill="${c}" text-anchor="${a}">${t}</text>`;
}

/* The rover. Origin is where the middle wheel touches the ground. Faces right. */
function rover(x, y, s, moving = true) {
  const wheel = cx => `<g class="${moving ? 'roll' : ''}"><circle cx="${cx}" cy="-17" r="17" fill="${K.dark}"/><circle cx="${cx}" cy="-17" r="7" fill="#7c80dc"/><rect x="${cx - 1.5}" y="-31" width="3" height="28" fill="#7c80dc" opacity=".55"/></g>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="4" cy="2" rx="82" ry="8" fill="#000" opacity=".28"/>
    <rect x="-64" y="-38" width="128" height="10" rx="5" fill="#5a5fc0"/>
    ${wheel(-42)}${wheel(0)}${wheel(42)}
    <g class="bob">
      <path d="M-58 -36 L-58 -70 Q-58 -82 -46 -82 L40 -82 Q52 -82 58 -72 L66 -52 L66 -36 Z" fill="${K.white}"/>
      <rect x="-58" y="-58" width="124" height="9" fill="${K.orange}"/>
      <rect x="-46" y="-76" width="42" height="13" rx="5" fill="${K.navy}"/>
      <rect x="62" y="-72" width="17" height="32" rx="5" fill="${K.navy}"/>
      <circle cx="70.5" cy="-63" r="5.5" fill="none" stroke="${K.teal}" stroke-width="2.5"/><circle cx="70.5" cy="-48" r="5.5" fill="none" stroke="${K.teal}" stroke-width="2.5"/>
      <path d="M0 -82 a10 10 0 0 1 20 0 z" fill="${K.yellow}"/>
      <rect x="26" y="-95" width="24" height="13" rx="5" fill="#3a3f9e"/><rect x="30" y="-101" width="16" height="7" rx="3.5" fill="${K.pink}"/>
      <rect x="-41" y="-122" width="5" height="40" fill="#c9ccf5"/><path d="M-52 -122 q13.5 -18 27 0 z" fill="#c9ccf5"/>
      <circle class="blinkdot" cx="-38.5" cy="-128" r="3" fill="${K.teal}"/>
    </g>
  </g>`;
}
/* where the rover's sensors are, for pointing labels and beams at them */
function roverPts(x, y, s) {
  return { light: [x + 10 * s, y - 86 * s], sonar: [x + 79 * s, y - 56 * s], lidar: [x + 38 * s, y - 100 * s],
    gps: [x - 38.5 * s, y - 128 * s], imu: [x, y - 56 * s] };
}
function satellite(x, y, s) {
  const panel = dx => `<g><rect x="${dx}" y="-9" width="34" height="18" rx="2" fill="#4fa3ff"/><path d="M${dx + 11} -9 v18 M${dx + 23} -9 v18 M${dx} 0 h34" stroke="#1b4f9e" stroke-width="1.5"/></g>`;
  return `<g class="float"><g transform="translate(${x} ${y}) scale(${s}) rotate(-12)">
    ${panel(-52)}${panel(18)}<rect x="-18" y="-4" width="36" height="8" fill="#c9ccf5"/>
    <rect x="-13" y="-15" width="26" height="30" rx="5" fill="${K.white}"/><rect x="-13" y="-4" width="26" height="6" fill="${K.orange}"/>
    <path d="M-7 15 q7 12 14 0 z" fill="#c9ccf5"/>
  </g></g>`;
}
function crystals(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <polygon points="0,0 22,-120 52,-150 74,-110 88,0" fill="#2fbfa3"/><polygon points="22,-120 52,-150 48,0 0,0" fill="${K.teal}"/>
    <polygon points="70,0 98,-90 126,-70 132,0" fill="#d9557a"/><polygon points="98,-90 126,-70 110,0 70,0" fill="${K.pink}"/>
    <polygon points="-40,0 -22,-56 0,-40 6,0" fill="#7a5fd6"/><polygon points="-22,-56 0,-40 -10,0 -40,0" fill="${K.purple}"/>
  </g>`;
}
function hills(w, h, top, id) {
  return `<path d="M0 ${top + 30} C ${w * .15} ${top - 40}, ${w * .3} ${top + 10}, ${w * .45} ${top - 20} S ${w * .75} ${top + 20}, ${w} ${top - 30} V ${h} H 0 Z" fill="${K.far}"/>
  <path d="M0 ${top + 80} C ${w * .2} ${top + 30}, ${w * .35} ${top + 90}, ${w * .55} ${top + 50} S ${w * .85} ${top + 70}, ${w} ${top + 40} V ${h} H 0 Z" fill="${K.mid}"/>`;
}
function ground(w, h, y) {
  return `<path d="M0 ${y} Q ${w * .5} ${y - 14} ${w} ${y} V ${h} H 0 Z" fill="${K.ground}"/><path d="M0 ${y} Q ${w * .5} ${y - 14} ${w} ${y}" fill="none" stroke="${K.edge}" stroke-width="4"/>`;
}

/* ---------- Hero: one rover, every sensor at work ---------- */
function heroScene() {
  const id = ++uid, W = 1200, H = 560, gx = 560, gy = 468, s = 1.75, p = roverPts(gx, gy, s);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Illustration: a rover at night using its sensors. A street lamp lights its light sensor, its ultrasonic sensor sends sound waves to a crystal rock, a satellite sends GPS signals to its antenna, and an IMU sits inside.">
    ${sky(W, H, id)}${stars(90, W, 330, 7)}
    <g><circle cx="1030" cy="118" r="66" fill="${K.orange}"/><path d="M1030 52 a66 66 0 0 1 0 132 a50 66 0 0 0 0 -132" fill="#e0662a"/>
      <ellipse cx="1030" cy="118" rx="110" ry="22" fill="none" stroke="${K.yellow}" stroke-width="5" opacity=".7" transform="rotate(-14 1030 118)"/></g>
    ${hills(W, H, 330, id)}
    ${ground(W, H, gy - 6)}
    <g class="flick"><polygon points="214,262 230,262 ${p.light[0] + 110},${gy} ${p.light[0] - 150},${gy}" fill="${K.yellow}" opacity=".13"/>
      <polygon points="216,264 228,264 ${p.light[0] + 20},${p.light[1] + 6} ${p.light[0] - 4},${p.light[1] + 6}" fill="${K.yellow}" opacity=".28"/></g>
    <g><rect x="160" y="250" width="9" height="${gy - 250}" fill="#3a3f9e"/><path d="M164 254 q0 -20 30 -20 h28" fill="none" stroke="#3a3f9e" stroke-width="8"/>
      <path d="M206 246 h32 l-6 16 h-20 z" fill="#5a5fc0"/><ellipse cx="222" cy="262" rx="12" ry="5" fill="${K.yellow}"/></g>
    ${satellite(300, 112, 1.2)}
    <line class="dash" x1="306" y1="134" x2="${p.gps[0]}" y2="${p.gps[1]}" stroke="${K.teal}" stroke-width="3" opacity=".9"/>
    ${crystals(930, gy - 4, 1.25)}
    <g fill="none" stroke="${K.teal}" stroke-width="4" stroke-linecap="round">
      ${[0, 1, 2, 3].map(i => `<path class="pulse d${i}" d="M${p.sonar[0] + 24 + i * 44} ${p.sonar[1] - 18 - i * 6} q${14 + i * 4} ${18 + i * 6} 0 ${36 + i * 12}"/>`).join('')}
    </g>
    <g fill="none" stroke="${K.teal}" stroke-width="3" stroke-dasharray="5 6" stroke-linecap="round" opacity=".7">
      ${[0, 1, 2].map(i => `<path class="back d${i}" d="M${p.sonar[0] + 180 - i * 46} ${p.sonar[1] + 6 - i * 4} q${-16 + i * 3} ${20 - i * 4} 0 ${40 - i * 8}"/>`).join('')}
    </g>
    ${rover(gx, gy, s)}
    <g fill="${K.teal}" opacity=".9">${[80, 120, 400, 760, 1100, 1150].map((x, i) => `<path d="M${x} ${gy - 2} l4 -14 l4 14 z M${x + 10} ${gy - 2} l3 -9 l3 9 z" opacity="${.5 + (i % 3) * .2}"/>`).join('')}</g>
    ${tag(612, 196, 'Light sensor', K.yellow, p.light[0], p.light[1])}
    ${tag(330, 218, 'GPS antenna', K.teal, p.gps[0], p.gps[1])}
    ${tag(700, 248, 'LiDAR', K.pink, p.lidar[0], p.lidar[1])}
    ${tag(830, 262, 'Ultrasonic sensor', K.teal, p.sonar[0], p.sonar[1])}
    ${tag(470, 510, 'IMU inside: motion + tilt', K.purple, p.imu[0], p.imu[1])}
  </svg>`;
}

/* ---------- One scene per video ---------- */
function art(level) {
  const id = ++uid, W = 400, H = 300;
  if (level === 1) {
    const gx = 200, gy = 238, s = .95, p = roverPts(gx, gy, s);
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="A torch shines on the rover's light sensor, and the robot reads 1.2 kilo-ohms">
      ${sky(W, H, id)}${stars(26, W, 150, 11)}${hills(W, H, 150, id)}${ground(W, H, gy - 4)}
      <g class="flick"><polygon points="330,92 344,108 ${p.light[0] + 22},${p.light[1] + 8} ${p.light[0] - 8},${p.light[1] - 4}" fill="${K.yellow}" opacity=".35"/>
        <polygon points="326,88 350,112 ${p.light[0] + 70},${gy} ${p.light[0] - 70},${gy - 30}" fill="${K.yellow}" opacity=".1"/></g>
      <g transform="translate(352 84) rotate(40)"><rect x="-10" y="0" width="20" height="58" rx="6" fill="${K.orange}"/><rect x="-15" y="-14" width="30" height="18" rx="5" fill="${K.white}"/><rect x="-10" y="-16" width="20" height="4" fill="${K.yellow}"/></g>
      ${rover(gx, gy, s, false)}
      <g class="pop"><rect x="26" y="44" width="122" height="54" rx="16" fill="#222760" stroke="${K.yellow}" stroke-width="2.5"/>
        ${text(87, 68, 'Robot reads', K.mute, 12, 600)}${text(87, 89, '1.2 kΩ', K.ink, 21, 900, 'middle', FR)}</g>
      <path d="M148 80 Q ${p.light[0] - 10} 84 ${p.light[0]} ${p.light[1] - 6}" fill="none" stroke="${K.yellow}" stroke-width="2.5" stroke-dasharray="4 5" class="dash"/>
      ${text(320, 282, 'Torch', K.mute, 13, 600)}
    </svg>`;
  }
  if (level === 2) {
    const gx = 96, gy = 222, s = .82, p = roverPts(gx, gy, s);
    const x0 = p.sonar[0], x1 = 318;
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Inside a cave, the rover sends ultrasonic pulses to a rock wall and times the echo">
      <rect width="${W}" height="${H}" fill="#191b4a"/>
      <path d="M0 0 H400 V40 C 340 70, 300 30, 250 58 S 140 40, 90 66 S 20 40, 0 60 Z" fill="#2a2470"/>
      <path d="M0 0 H400 V22 C 330 44, 280 14, 220 36 S 90 18, 0 34 Z" fill="#352d88"/>
      ${ground(W, H, gy - 2)}
      <path d="M${x1} ${gy} L${x1 + 6} 70 L${x1 + 40} 50 L400 60 V${gy} Z" fill="#3d33a0"/><path d="M${x1} ${gy} L${x1 + 6} 70 L${x1 + 30} 90 L${x1 + 26} ${gy} Z" fill="#4c40b8"/>
      <g fill="none" stroke="${K.teal}" stroke-width="3.5" stroke-linecap="round">
        ${[0, 1, 2, 3].map(i => `<path class="pulse d${i}" d="M${x0 + 16 + i * 46} ${p.sonar[1] - 14 - i * 5} q${11 + i * 3} ${14 + i * 5} 0 ${28 + i * 10}"/>`).join('')}</g>
      <g fill="none" stroke="${K.teal}" stroke-width="2.5" stroke-dasharray="4 5" stroke-linecap="round" opacity=".75">
        ${[0, 1, 2].map(i => `<path class="back d${i}" d="M${x1 - 14 - i * 46} ${p.sonar[1] + 22 - i * 3} q${-12 + i * 2} ${15 - i * 3} 0 ${30 - i * 6}"/>`).join('')}</g>
      ${rover(gx, gy, s, false)}
      <line x1="${x0}" y1="262" x2="${x1}" y2="262" stroke="${K.white}" stroke-width="2"/><path d="M${x0} 255 v14 M${x1} 255 v14" stroke="${K.white}" stroke-width="2"/>
      ${text((x0 + x1) / 2, 254, '4.1 m', K.ink, 18, 900, 'middle', FR)}
      ${text((x0 + x1) / 2, 288, 'echo back after 24 ms', K.mute, 13, 600)}
      ${text(210, 112, 'pulse out', K.teal, 13, 700)}
    </svg>`;
  }
  const gx = 230, gy = 236, s = .72, p = roverPts(gx, gy, s);
  const r = rnd(5); let dots = '';
  for (let i = 0; i < 10; i++) dots += `<circle cx="${(gx - 40 + (r() - .5) * 120).toFixed(0)}" cy="${(gy - 26 + (r() - .5) * 46).toFixed(0)}" r="5" fill="${K.teal}" opacity="${(.35 + r() * .6).toFixed(2)}" class="tw"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="A satellite sends jumpy GPS fixes, the IMU path drifts, and the fused path follows the rover closely">
    ${sky(W, H, id)}${stars(30, W, 150, 23)}${hills(W, H, 160, id)}${ground(W, H, gy - 4)}
    ${satellite(70, 56, .7)}
    <line class="dash" x1="76" y1="70" x2="${p.gps[0]}" y2="${p.gps[1]}" stroke="${K.teal}" stroke-width="2.5" opacity=".8"/>
    ${dots}
    <path d="M10 ${gy - 18} C 70 ${gy - 30}, 120 ${gy - 6}, 170 ${gy - 20} S 210 ${gy - 60}, 250 ${gy - 92}" fill="none" stroke="${K.yellow}" stroke-width="3" stroke-dasharray="7 6"/>
    <path class="draw" d="M10 ${gy - 16} C 70 ${gy - 22}, 120 ${gy - 12}, 170 ${gy - 16} S ${gx - 30} ${gy - 18}, ${gx - 6} ${gy - 18}" fill="none" stroke="${K.pink}" stroke-width="4" stroke-linecap="round"/>
    ${rover(gx, gy, s, false)}
    <g transform="translate(276 34)"><rect width="110" height="76" rx="14" fill="#222760" stroke="${K.purple}" stroke-width="2"/>
      ${(() => { const c = (mu, sd, h) => { let d = ''; for (let x = 8; x <= 102; x += 3) { const z = (x - mu) / sd; d += (x === 8 ? 'M' : 'L') + x + ' ' + (62 - h * Math.exp(-z * z / 2)).toFixed(1) + ' '; } return d; };
        return `<path d="${c(44, 14, 24)}" fill="none" stroke="${K.yellow}" stroke-width="2"/><path d="${c(66, 18, 20)}" fill="none" stroke="${K.teal}" stroke-width="2"/><path d="${c(52, 8, 46)}" fill="none" stroke="${K.pink}" stroke-width="3"/>`; })()}
      <line x1="8" y1="62" x2="102" y2="62" stroke="${K.mute}" stroke-width="1.5"/></g>
    ${text(268, gy - 98, 'IMU drifts', K.yellow, 12, 700, 'start')}
    ${text(36, gy - 66, 'GPS jumps', K.teal, 12, 700, 'start')}
    ${text(40, gy + 28, 'Fused stays on track', K.pink, 13, 800, 'start')}
  </svg>`;
}

/* ---------- Home: the three-step chain, illustrated ---------- */
function chainPic(n) {
  const id = ++uid, W = 400, H = 320;
  if (n === 1) {
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="A bright light shining waves of light to the right">
      <rect width="${W}" height="${H}" fill="#1a1e52"/>${stars(16, W, H, 3)}
      <g class="spin"><g stroke="${K.yellow}" stroke-width="8" stroke-linecap="round">
        ${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<line x1="${150 + Math.cos(a) * 78}" y1="${160 + Math.sin(a) * 78}" x2="${150 + Math.cos(a) * 104}" y2="${160 + Math.sin(a) * 104}"/>`; }).join('')}</g></g>
      <circle cx="150" cy="160" r="62" fill="${K.yellow}"/><circle cx="150" cy="160" r="44" fill="#ffe08a"/>
      <g fill="none" stroke="${K.yellow}" stroke-width="4" stroke-linecap="round">${[0, 1, 2].map(i => `<path class="pulse d${i}" d="M${268 + i * 30} ${130 - i * 6} q14 ${30 + i * 6} 0 ${60 + i * 12}"/>`).join('')}</g>
    </svg>`;
  }
  if (n === 2) {
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Close-up of a photoresistor: light hits its surface and current flows down its two legs">
      <rect width="${W}" height="${H}" fill="#1a1e52"/>
      <g stroke="${K.yellow}" stroke-width="4" stroke-linecap="round" opacity=".8"><line class="dash" x1="60" y1="40" x2="150" y2="110"/><line class="dash" x1="40" y1="90" x2="138" y2="134"/><line class="dash" x1="110" y1="20" x2="172" y2="100"/></g>
      <rect x="168" y="196" width="8" height="110" fill="#c9ccf5"/><rect x="224" y="196" width="8" height="110" fill="#c9ccf5"/>
      <line class="flow" x1="172" y1="200" x2="172" y2="306" stroke="${K.teal}" stroke-width="6"/><line class="flow" x1="228" y1="306" x2="228" y2="200" stroke="${K.teal}" stroke-width="6"/>
      <circle cx="200" cy="150" r="66" fill="${K.orange}"/><circle cx="200" cy="150" r="54" fill="#ffd9a8"/>
      <path d="M160 132 h70 a6 6 0 0 1 0 12 h-60 a6 6 0 0 0 0 12 h60 a6 6 0 0 1 0 12 h-70" fill="none" stroke="#c0563a" stroke-width="6" stroke-linecap="round"/>
      ${text(300, 238, 'current', K.teal, 15, 700, 'start')}${text(300, 258, 'flows', K.teal, 15, 700, 'start')}
    </svg>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="A microchip receives the number 1.2 kilo-ohms and tells the rover to turn left">
    <rect width="${W}" height="${H}" fill="#1a1e52"/>
    <g fill="#7c80dc">${Array.from({ length: 6 }, (_, i) => `<rect x="${118 + i * 30}" y="44" width="8" height="18"/><rect x="${118 + i * 30}" y="218" width="8" height="18"/><rect x="72" y="${88 + i * 22}" width="18" height="8"/><rect x="310" y="${88 + i * 22}" width="18" height="8"/>`).join('')}</g>
    <rect x="90" y="60" width="220" height="160" rx="18" fill="#2b3088"/><rect x="108" y="78" width="184" height="124" rx="10" fill="#10133a"/>
    ${text(200, 120, '1.2 kΩ', K.ink, 32, 900, 'middle', FR)}
    ${text(200, 152, 'light > 600', K.mute, 15, 600)}
    ${text(200, 182, 'turn_left()', K.teal, 18, 800)}
    <circle class="blinkdot" cx="276" cy="92" r="5" fill="${K.pink}"/>
    <path d="M150 276 q50 -36 100 0" fill="none" stroke="${K.yellow}" stroke-width="5" stroke-linecap="round"/><path d="M138 266 l12 10 l-16 6" fill="none" stroke="${K.yellow}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

/* ---------- Small icons (objectives) ---------- */
function icon(name) {
  if (name === 'sensor') return `<svg viewBox="0 0 84 84" aria-hidden="true"><rect width="84" height="84" rx="22" fill="#2b3088"/><circle cx="42" cy="38" r="20" fill="${K.orange}"/><circle cx="42" cy="38" r="15" fill="#ffd9a8"/><path d="M31 33 h22 a3 3 0 0 1 0 6 h-20 a3 3 0 0 0 0 6 h20" fill="none" stroke="#c0563a" stroke-width="3" stroke-linecap="round"/><path d="M36 58 v14 M48 58 v14" stroke="#c9ccf5" stroke-width="4"/><path d="M14 14 l12 10 M24 8 l8 12" stroke="${K.yellow}" stroke-width="3" stroke-linecap="round"/></svg>`;
  if (name === 'noise') { const r = rnd(9); let d = ''; for (let i = 0; i < 9; i++) d += `<circle cx="${14 + i * 7}" cy="${(42 + (r() - .5) * 30).toFixed(0)}" r="3.5" fill="${K.teal}"/>`;
    return `<svg viewBox="0 0 84 84" aria-hidden="true"><rect width="84" height="84" rx="22" fill="#2b3088"/>${d}<line x1="10" y1="42" x2="74" y2="42" stroke="${K.pink}" stroke-width="4" stroke-linecap="round"/></svg>`; }
  const c = (mu, sd, h) => { let d = ''; for (let x = 10; x <= 74; x += 2) { const z = (x - mu) / sd; d += (x === 10 ? 'M' : 'L') + x + ' ' + (66 - h * Math.exp(-z * z / 2)).toFixed(1) + ' '; } return d; };
  return `<svg viewBox="0 0 84 84" aria-hidden="true"><rect width="84" height="84" rx="22" fill="#2b3088"/><path d="${c(34, 9, 20)}" fill="none" stroke="${K.yellow}" stroke-width="3"/><path d="${c(52, 11, 18)}" fill="none" stroke="${K.teal}" stroke-width="3"/><path d="${c(42, 5, 46)}" fill="none" stroke="${K.pink}" stroke-width="4"/></svg>`;
}

/* ---------- Lab teaser pictures ---------- */
function labPic(name) {
  const W = 320, H = 170;
  if (name === 'quiz') return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">
    <rect x="34" y="34" width="120" height="100" rx="16" fill="#2b3088" transform="rotate(-8 94 84)"/>
    <rect x="100" y="30" width="120" height="110" rx="16" fill="${K.white}"/>${text(160, 98, '?', '#2b3088', 56, 900, 'middle', FR)}
    <g class="pop"><circle cx="232" cy="118" r="30" fill="${K.yellow}"/><path d="M218 118 l10 10 l18 -20" fill="none" stroke="#1b1640" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
  if (name === 'echo') return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">
    <rect x="30" y="58" width="44" height="54" rx="10" fill="#2b3088"/><circle cx="52" cy="74" r="9" fill="none" stroke="${K.teal}" stroke-width="3"/><circle cx="52" cy="96" r="9" fill="none" stroke="${K.teal}" stroke-width="3"/>
    <g fill="none" stroke="${K.teal}" stroke-width="4" stroke-linecap="round">${[0, 1, 2, 3].map(i => `<path class="pulse d${i}" d="M${96 + i * 40} ${70 - i * 6} q${12 + i * 3} ${15 + i * 6} 0 ${30 + i * 12}"/>`).join('')}</g>
    <rect x="270" y="24" width="22" height="122" rx="4" fill="${K.pink}"/></svg>`;
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">
    <path d="M20 120 C 80 90, 120 140, 170 100 S 250 40, 300 70" fill="none" stroke="${K.yellow}" stroke-width="4" stroke-dasharray="8 7"/>
    ${[[60, 92], [96, 134], [140, 96], [180, 130], [214, 70], [250, 96], [286, 120]].map(([x, y]) => `<circle class="tw" cx="${x}" cy="${y}" r="6" fill="${K.teal}"/>`).join('')}
    <path class="draw" d="M20 116 C 80 110, 120 116, 170 108 S 250 100, 300 102" fill="none" stroke="${K.pink}" stroke-width="6" stroke-linecap="round"/></svg>`;
}
