// 🚀 Kora im All – Bullet Hell (erstmal nur für Jesse zum Testen)
//
// 1) Werft: Kora baut ein Raumschiff. Jedes Teil braucht Punkte aus echten Quests in einer Kategorie
//    (gezählt ab dem Moment, wo das vorige Teil fertig ist). state.ship = { step, base: { cat: Punkte } }
// 2) Spiel: Endlos-Modus (3 Story-Level kommen später). Finger ziehen = fliegen, Kora schießt von selbst.
//
// Balancing Werft: 6 Teile, zusammen ~620 P ≈ eine gute Woche normales Spielen.
import { allTimePoints } from './store.js';
import { categories } from './categories.js';
import { esc } from './util.js';

const BASE = import.meta.env.BASE_URL;

// Nur für mich (Jesse) – später für alle
export const spaceAllowed = (state) => (state?.name || '').trim().toLowerCase() === 'jesse';

// ---------------------------------------------------------------- Werft (Quest-Reihe)
export const SHIP_STEPS = [
  { id: 'hull', icon: '🔩', name: 'Der Rumpf', cat: 'struktur', need: 120, text: 'Erst mal ein stabiler Rumpf. Ordnung muss sein – sammel Struktur-Punkte, ich schweiße!' },
  { id: 'engine', icon: '🔥', name: 'Die Triebwerke', cat: 'sport', need: 80, text: 'Ohne Power kein Weltall. Deine Sport-Punkte gehen direkt in die Triebwerke.' },
  { id: 'cockpit', icon: '🧠', name: 'Bordcomputer & Cockpit', cat: 'wissen', need: 80, text: 'Irgendwer muss navigieren. Wissen-Punkte = Rechenleistung.' },
  { id: 'shield', icon: '🛡️', name: 'Der Schutzschild', cat: 'leben', need: 80, text: 'Asteroiden sind gemein. Pass auf dich auf, dann pass ich auf uns auf.' },
  { id: 'radio', icon: '📡', name: 'Die Funkanlage', cat: 'soziales', need: 60, text: 'Damit ich aus dem All Grüße an alle schicken kann. Soziale Punkte bitte!' },
  { id: 'laser', icon: '🔫', name: 'Die Kora-Kanone', cat: null, need: 200, text: 'Das letzte Teil. Egal welche Punkte – Hauptsache viele. Pew pew!' },
];

const ship = (state) => (state.ship && typeof state.ship === 'object' ? state.ship : null);
export const shipDone = (state) => (ship(state)?.step || 0) >= SHIP_STEPS.length;
const pointsIn = (state, cat) => {
  const all = allTimePoints(state);
  return cat ? all[cat] || 0 : Object.values(all).reduce((a, b) => a + b, 0);
};
const snapshot = (state) => Object.fromEntries([...categories.map((c) => [c.id, pointsIn(state, c.id)]), ['_all', pointsIn(state, null)]]);

// Werft starten (beim ersten Öffnen)
export function shipStart(state) {
  if (ship(state)) return false;
  state.ship = { step: 0, base: snapshot(state) };
  return true;
}

export function shipProgress(state) {
  const sh = ship(state);
  if (!sh || shipDone(state)) return null;
  const st = SHIP_STEPS[sh.step];
  const now = pointsIn(state, st.cat);
  const from = sh.base?.[st.cat || '_all'] ?? now;
  return { step: st, have: Math.max(0, Math.min(st.need, now - from)), ready: now - from >= st.need };
}

// Teil einbauen → Text für die Meldung oder null
export function shipBuild(state, cheat = false) {
  const p = shipProgress(state);
  if (!p || (!p.ready && !cheat)) return null;
  state.ship = { step: state.ship.step + 1, base: snapshot(state) };
  return shipDone(state)
    ? '<strong>🚀 DAS KORA-RAUMSCHIFF IST FERTIG!</strong> Ab ins All – unter 🎮 Spiele!'
    : `<strong>${p.step.icon} ${esc(p.step.name)} eingebaut!</strong> Weiter geht’s mit ${SHIP_STEPS[state.ship.step].icon} ${esc(SHIP_STEPS[state.ship.step].name)}`;
}

// 🛠️ Test-Werkzeug: Fortschritt direkt auf Schritt n setzen (n fertige Teile, 0 = alles zurück).
// Der Punkte-Zähler für das nächste Teil startet dabei neu.
export function shipSetStep(state, n) {
  const step = Math.max(0, Math.min(SHIP_STEPS.length, n));
  state.ship = { step, base: snapshot(state) };
  return step >= SHIP_STEPS.length ? '🛠️ Alle Teile erfüllt – Schiff fertig' : step === 0 ? '🛠️ Werft komplett zurückgesetzt' : `🛠️ Stand: ${step} / ${SHIP_STEPS.length} Teile`;
}

export function shipDevPanel(state) {
  const n = ship(state)?.step || 0;
  return `
    <details class="ship-dev">
      <summary>🛠️ Test-Werkzeug (nur du)</summary>
      <ul>${SHIP_STEPS.map((s, i) => `
        <li>
          <span>${i < n ? '✅' : '⬜'} ${s.icon} ${esc(s.name)}</span>
          ${i < n
            ? `<button data-g="dev-step" data-n="${i}">↺ zurücksetzen</button>`
            : `<button data-g="dev-step" data-n="${i + 1}">✓ erfüllen</button>`}
        </li>`).join('')}
      </ul>
      <div class="ship-dev-all">
        <button data-g="dev-step" data-n="${SHIP_STEPS.length}">Alles erfüllen</button>
        <button data-g="dev-step" data-n="0">Alles zurücksetzen</button>
      </div>
      <small>Erfüllen setzt auch alle Teile davor auf fertig, Zurücksetzen auch alle danach.</small>
    </details>`;
}

// Das Schiff als SVG – Teile erscheinen, sobald sie gebaut sind (n = Anzahl fertiger Teile)
export function shipSvg(n, size = 160) {
  const on = (i) => n > i;
  const ghost = (i) => (on(i) ? '' : ' opacity="0.13" stroke-dasharray="4 4"');
  return `
    <svg class="ship-svg" viewBox="0 0 120 140" width="${size}" height="${Math.round(size * 1.17)}" aria-hidden="true">
      <defs>
        <linearGradient id="sh-hull" x1="0" x2="1"><stop offset="0" stop-color="#c9a37e"/><stop offset=".5" stop-color="#f4dcc0"/><stop offset="1" stop-color="#a77b56"/></linearGradient>
        <linearGradient id="sh-fire" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3a8"/><stop offset=".5" stop-color="#ff9a2e"/><stop offset="1" stop-color="#ff3d00" stop-opacity="0"/></linearGradient>
      </defs>
      ${on(3) ? '<ellipse cx="60" cy="66" rx="56" ry="64" fill="#4cc9f0" opacity=".12" stroke="#4cc9f0" stroke-opacity=".55" stroke-width="2"/>' : `<ellipse cx="60" cy="66" rx="56" ry="64" fill="none" stroke="#4cc9f0"${ghost(3)} stroke-width="2"/>`}
      <g${ghost(1)}>
        ${on(1) ? '<path d="M38 112 L46 112 L42 134 Z M74 112 L82 112 L78 134 Z" fill="url(#sh-fire)" class="ship-fire"/>' : ''}
        <rect x="34" y="96" width="16" height="18" rx="5" fill="#6c7787" stroke="#2a2420" stroke-width="2"/>
        <rect x="70" y="96" width="16" height="18" rx="5" fill="#6c7787" stroke="#2a2420" stroke-width="2"/>
      </g>
      <g${ghost(5)}>
        <rect x="12" y="58" width="8" height="26" rx="3" fill="#e64980" stroke="#2a2420" stroke-width="2"/>
        <rect x="100" y="58" width="8" height="26" rx="3" fill="#e64980" stroke="#2a2420" stroke-width="2"/>
        <path d="M20 80 L40 72 L40 90 Z M100 80 L80 72 L80 90 Z" fill="#a77b56" stroke="#2a2420" stroke-width="2"/>
      </g>
      <path d="M60 6 C82 26 88 56 86 104 L34 104 C32 56 38 26 60 6 Z" fill="url(#sh-hull)" stroke="#2a2420" stroke-width="2.5"${ghost(0)}/>
      <g${ghost(4)}>
        <line x1="60" y1="6" x2="60" y2="-2" stroke="#2a2420" stroke-width="2"/>
        <circle cx="60" cy="-3" r="3" fill="#ff6b6b"/>
        <path d="M50 92 h20" stroke="#2a2420" stroke-width="2"/><circle cx="54" cy="98" r="2" fill="#2ec27e"/><circle cx="60" cy="98" r="2" fill="#ffbe0b"/><circle cx="66" cy="98" r="2" fill="#ff6b6b"/>
      </g>
      <g${ghost(2)}>
        <circle cx="60" cy="52" r="17" fill="#1d4f9a" stroke="#2a2420" stroke-width="2.5"/>
        ${on(2) ? `<clipPath id="sh-win"><circle cx="60" cy="52" r="15"/></clipPath><image href="${BASE}kora/stand.webp" x="44" y="38" width="32" height="32" clip-path="url(#sh-win)"/>` : ''}
        <path d="M49 44 a14 14 0 0 1 9 -6" stroke="#fff" stroke-opacity=".6" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      </g>
    </svg>`;
}

export function shipCard(state, { cheat = false } = {}) {
  const sh = ship(state);
  const n = sh?.step || 0;
  const p = shipProgress(state);
  const list = SHIP_STEPS.map(
    (s, i) => `<li class="${i < n ? 'is-done' : i === n ? 'is-now' : ''}"><span>${i < n ? '✓' : s.icon}</span>${esc(s.name)}${s.cat ? ` <small>${categories.find((c) => c.id === s.cat)?.icon || ''}</small>` : ''}</li>`
  ).join('');
  return `
    <div class="ship-yard">
      ${shipSvg(n, 150)}
      <h2>🛠️ Koras Raumschiff-Werft</h2>
      ${
        p
          ? `<p><strong>Teil ${n + 1} / ${SHIP_STEPS.length}: ${p.step.icon} ${esc(p.step.name)}</strong><br />${esc(p.step.text)}</p>
             <div class="ship-bar"><i style="width:${(p.have / p.step.need) * 100}%"></i></div>
             <small class="ship-num">${p.have} / ${p.step.need} P ${p.step.cat ? `in ${categories.find((c) => c.id === p.step.cat)?.name}` : '(alle Kategorien)'} · seit dem letzten Teil</small>
             ${p.ready ? '<button class="set-btn game-go" data-g="ship-build">🔧 Kora, bau das ein!</button>' : '<p class="game-note">Mach Quests – dann kann ich weiterbauen 🦘</p>'}`
          : ''
      }
      <ol class="ship-steps">${list}</ol>
      ${cheat ? shipDevPanel(state) : ''}
    </div>`;
}

// ================================================================ Das Spiel (Endlos)
export const SPACE = {
  id: 'space',
  name: 'Kora im All',
  label: 'Kora im All 🚀',
  icon: '🚀',
  unit: 'Punkte',
  modes: [
    { id: 'l1', name: 'Level 1 · Asteroidengürtel', soon: true },
    { id: 'l2', name: 'Level 2 · Die Drohnen-Flotte', soon: true },
    { id: 'l3', name: 'Level 3 · Das Mutterschiff', soon: true },
    { id: 'endless', name: '♾️ Endlos', soon: false },
  ],
};

// Schiff einmal als Bild rendern (fürs Canvas)
function shipImage() {
  const svg = shipSvg(SHIP_STEPS.length, 120).replace(/<image[^>]*\/>/, '').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
  const im = new Image();
  im.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  return im;
}

export function runSpace(field, { hud, end }) {
  const cv = document.createElement('canvas');
  cv.className = 'space-cv';
  field.appendChild(cv);
  const ctx = cv.getContext('2d');
  const shipIm = shipImage();
  const koraIm = new Image();
  koraIm.src = `${BASE}kora/stand.webp`;
  let W = 0, H = 0, dpr = 1;
  const resize = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = field.clientWidth;
    H = field.clientHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    cv.style.width = `${W}px`;
    cv.style.height = `${H}px`;
  };
  resize();
  window.addEventListener('resize', resize);

  const rnd = (a, b) => a + Math.random() * (b - a);
  const LIVES = 3;
  const P = { x: W / 2, y: H - 120, r: 4, lives: LIVES, inv: 2, gun: 1, shield: 0, cool: 0 };
  const SW = 56, SH = 65; // Schiffsgröße
  let shots = [], bullets = [], foes = [], items = [], parts = [], pops = [];
  const stars = Array.from({ length: 80 }, () => ({ x: Math.random() * W, y: Math.random() * H, z: rnd(0.2, 1) }));
  let score = 0, t = 0, spawnT = 0, bossAt = 55, boss = null, shake = 0;
  let raf = 0, last = performance.now(), over = false;

  // Steuerung: relativ ziehen, damit der Finger das Schiff nicht verdeckt
  let drag = null;
  const down = (e) => {
    drag = { x: e.clientX, y: e.clientY, px: P.x, py: P.y };
    field.setPointerCapture?.(e.pointerId);
  };
  const move = (e) => {
    if (!drag) return;
    P.x = Math.max(14, Math.min(W - 14, drag.px + (e.clientX - drag.x) * 1.15));
    P.y = Math.max(60, Math.min(H - 40, drag.py + (e.clientY - drag.y) * 1.15));
  };
  const up = () => (drag = null);
  field.addEventListener('pointerdown', down);
  field.addEventListener('pointermove', move);
  field.addEventListener('pointerup', up);
  field.addEventListener('pointercancel', up);

  const diff = () => 1 + t / 40; // wird mit der Zeit schwerer

  // ---------- Gegner
  const fire = (x, y, ang, sp, col = '#ff5d8f', r = 5) => bullets.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, r, col });
  const aim = (x, y) => Math.atan2(P.y - y, P.x - x);
  const TYPES = {
    rock: { hp: 6, r: 26, pts: 30 },
    drone: { hp: 4, r: 15, pts: 50 },
    fan: { hp: 10, r: 19, pts: 90 },
    spinner: { hp: 16, r: 22, pts: 140 },
  };
  function spawn(type, opts = {}) {
    const d = diff();
    const T = TYPES[type];
    const f = { type, x: opts.x ?? rnd(30, W - 30), y: -40, hp: T.hp * (type === 'rock' ? opts.size || 1 : 1) * (0.8 + d * 0.2), r: T.r * (opts.size || 1), pts: T.pts, t: 0, cd: rnd(0.6, 1.4), size: opts.size || 1, rot: rnd(0, 6), vr: rnd(-1.5, 1.5) };
    if (type === 'rock') Object.assign(f, { vx: opts.vx ?? rnd(-40, 40), vy: opts.vy ?? rnd(70, 120) * (0.9 + d * 0.1), y: opts.y ?? -40 });
    if (type === 'drone') Object.assign(f, { vx: 0, vy: 150, stopY: rnd(80, H * 0.35) });
    if (type === 'fan') Object.assign(f, { vx: rnd(-30, 30), vy: 90, stopY: rnd(70, H * 0.3) });
    if (type === 'spinner') Object.assign(f, { vx: 0, vy: 80, stopY: rnd(100, H * 0.3), spin: rnd(0, 6) });
    f.max = f.hp;
    foes.push(f);
  }
  function spawnBoss() {
    boss = { type: 'boss', x: W / 2, y: -80, vx: 60, vy: 60, r: 46, hp: 260 * diff(), t: 0, cd: 1, phase: 0, spin: 0, pts: 1500 };
    boss.max = boss.hp;
    foes.push(boss);
    pop('⚠️ MUTTERSCHIFF!', W / 2, H * 0.3, '#ff6b6b', 2);
  }
  function foeAI(f, dt) {
    f.t += dt;
    const d = diff();
    if (f.type === 'rock') {
      f.rot += f.vr * dt;
      return;
    }
    if (f.stopY != null && f.y >= f.stopY) {
      f.vy = 0;
      if (!f.vx) f.vx = rnd(-50, 50);
    }
    if (f.x < 30 || f.x > W - 30) f.vx = -f.vx;
    if (f.type !== 'boss' && f.t > 9) f.vy = 120; // nach einer Weile wieder abhauen
    f.cd -= dt;
    if (f.cd > 0 || f.y < 0) return;
    if (f.type === 'drone') {
      f.cd = 1.3 / Math.sqrt(d);
      fire(f.x, f.y, aim(f.x, f.y), 190 + 25 * d, '#ff6b6b');
    } else if (f.type === 'fan') {
      f.cd = 1.8 / Math.sqrt(d);
      const a = aim(f.x, f.y);
      const n = 3 + Math.min(4, Math.floor(d));
      for (let i = 0; i < n; i++) fire(f.x, f.y, a + (i - (n - 1) / 2) * 0.22, 160 + 15 * d, '#ffbe0b');
    } else if (f.type === 'spinner') {
      f.cd = 0.16;
      f.spin += 0.45;
      for (let k = 0; k < 3; k++) fire(f.x, f.y, f.spin + (k * Math.PI * 2) / 3, 120 + 10 * d, '#c77dff', 4.5);
    } else if (f.type === 'boss') {
      f.vy = f.y < 110 ? 60 : 0;
      f.spin += dt;
      const phase = Math.floor(f.t / 6) % 3;
      if (phase === 0) {
        f.cd = 0.1;
        for (let k = 0; k < 4; k++) fire(f.x, f.y + 10, f.spin * 2.2 + (k * Math.PI) / 2, 140, '#c77dff', 5);
      } else if (phase === 1) {
        f.cd = 0.9;
        const a = aim(f.x, f.y);
        for (let i = 0; i < 9; i++) fire(f.x, f.y + 20, a + (i - 4) * 0.14, 210, '#ffbe0b');
      } else {
        f.cd = 1.1;
        const n = 22;
        for (let i = 0; i < n; i++) fire(f.x, f.y, (i / n) * Math.PI * 2 + f.spin, 120, '#ff5d8f', 6);
      }
    }
  }

  // ---------- Effekte
  function boom(x, y, col, n = 14) {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, 6.3), s = rnd(40, 220);
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(0.3, 0.7), col });
    }
  }
  function pop(text, x, y, col = '#fff', life = 0.8) {
    pops.push({ text, x, y, col, life, max: life });
  }
  function drop(x, y, big) {
    const r = Math.random();
    const kind = big ? 'gun' : r < 0.07 ? 'gun' : r < 0.1 ? 'shield' : r < 0.115 ? 'heart' : null;
    if (kind) items.push({ kind, x, y, vy: 70 });
  }
  function kill(f) {
    f.dead = true;
    score += f.pts;
    boom(f.x, f.y, f.type === 'rock' ? '#c9a37e' : '#ff9a2e', f.type === 'boss' ? 60 : 16);
    pop(`+${f.pts}`, f.x, f.y - 10, '#ffe48f');
    if (f.type === 'rock' && f.size > 0.6) {
      for (const s of [-1, 1]) spawn('rock', { x: f.x, y: f.y, size: f.size * 0.6, vx: s * rnd(50, 90), vy: rnd(60, 110) });
    }
    if (f.type === 'boss') {
      boss = null;
      bossAt = t + 60;
      bullets = [];
      shake = 0.8;
      drop(f.x, f.y, true);
      items.push({ kind: 'heart', x: f.x + 30, y: f.y, vy: 70 });
      pop('MUTTERSCHIFF ZERSTÖRT! 🎉', W / 2, H * 0.35, '#2ec27e', 2.2);
    } else drop(f.x, f.y);
  }
  function hit() {
    if (P.inv > 0) return;
    if (P.shield) {
      P.shield = 0;
      P.inv = 1;
      pop('Schild weg!', P.x, P.y - 40, '#4cc9f0');
      bullets = bullets.filter((b) => Math.hypot(b.x - P.x, b.y - P.y) > 90);
      return;
    }
    P.lives--;
    P.inv = 2;
    P.gun = Math.max(1, P.gun - 1);
    shake = 0.4;
    boom(P.x, P.y, '#ff6b6b', 24);
    bullets = bullets.filter((b) => Math.hypot(b.x - P.x, b.y - P.y) > 140); // Gnade
    navigator.vibrate?.(120);
    if (P.lives <= 0) finish();
  }
  function finish() {
    if (over) return;
    over = true;
    const line = score >= 20000 ? 'Du bist ein Ass im All! 🌌🤩' : score >= 6000 ? 'Pew pew! Das war richtig stark 🚀' : score >= 1500 ? 'Gar nicht schlecht für den Anfang 🦘' : 'Das All ist gemein … nochmal? 🥲';
    setTimeout(() => end(Math.floor(score), { line }), 700);
  }

  // ---------- Hauptschleife
  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!over) update(dt);
    draw(dt);
    raf = requestAnimationFrame(tick);
  };
  function update(dt) {
    t += dt;
    score += dt * 10; // überleben zählt auch
    P.inv = Math.max(0, P.inv - dt);
    const d = diff();
    // Schießen (automatisch)
    P.cool -= dt;
    if (P.cool <= 0) {
      P.cool = 0.11;
      const g = P.gun;
      const add = (dx, ang) => shots.push({ x: P.x + dx, y: P.y - 26, vx: Math.sin(ang) * 620, vy: -Math.cos(ang) * 620 });
      add(0, 0);
      if (g >= 2) { add(-10, -0.05); add(10, 0.05); }
      if (g >= 3) { add(-16, -0.18); add(16, 0.18); }
      if (g >= 4) { add(-20, -0.32); add(20, 0.32); }
    }
    // Spawnen
    if (!boss && t >= bossAt) spawnBoss();
    spawnT -= dt;
    if (spawnT <= 0) {
      spawnT = (boss ? 2.4 : 1.15) / Math.sqrt(d);
      const r = Math.random();
      if (r < 0.42) spawn('rock', { size: rnd(0.7, 1.25) });
      else if (r < 0.72) spawn('drone');
      else if (r < 0.9 || d < 1.6) spawn('fan');
      else spawn('spinner');
      if (d > 2.2 && Math.random() < 0.3) spawn('drone');
    }
    for (const s of stars) {
      s.y += (40 + 160 * s.z) * dt;
      if (s.y > H) { s.y = -2; s.x = Math.random() * W; }
    }
    for (const s of shots) { s.x += s.vx * dt; s.y += s.vy * dt; }
    shots = shots.filter((s) => s.y > -20 && s.x > -20 && s.x < W + 20 && !s.hit);
    for (const f of foes) {
      f.x += (f.vx || 0) * dt;
      f.y += (f.vy || 0) * dt;
      foeAI(f, dt);
      for (const s of shots) {
        if (s.hit || Math.abs(s.x - f.x) > f.r || Math.abs(s.y - f.y) > f.r) continue;
        s.hit = true;
        f.hp -= 1;
        f.flash = 0.06;
        if (f.hp <= 0 && !f.dead) kill(f);
      }
      if (!f.dead && Math.hypot(f.x - P.x, f.y - P.y) < f.r * 0.8 + P.r + 6) {
        hit();
        if (f.type !== 'boss') { f.hp = 0; kill(f); }
      }
      if (f.y > H + 60 || f.x < -80 || f.x > W + 80) f.dead = true;
    }
    foes = foes.filter((f) => !f.dead);
    for (const b of bullets) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (Math.hypot(b.x - P.x, b.y - P.y) < b.r + P.r) { b.gone = true; hit(); }
    }
    bullets = bullets.filter((b) => !b.gone && b.x > -20 && b.x < W + 20 && b.y > -40 && b.y < H + 20);
    for (const it of items) {
      it.y += it.vy * dt;
      if (Math.hypot(it.x - P.x, it.y - P.y) < 30) {
        it.got = true;
        if (it.kind === 'gun') { P.gun = Math.min(4, P.gun + 1); pop(P.gun === 4 ? 'MAX POWER!' : 'Power up!', P.x, P.y - 40, '#ffe48f'); }
        if (it.kind === 'shield') { P.shield = 1; pop('Schild!', P.x, P.y - 40, '#4cc9f0'); }
        if (it.kind === 'heart') { if (P.lives < LIVES) P.lives++; else score += 500; pop('❤️', P.x, P.y - 40); }
      }
    }
    items = items.filter((i) => !i.got && i.y < H + 30);
    hud(`<span>🚀 ${Math.floor(score).toLocaleString('de-DE')}</span><span>${'⚡'.repeat(P.gun)}</span><span>${'❤️'.repeat(Math.max(0, P.lives))}${'🤍'.repeat(LIVES - Math.max(0, P.lives))}</span>`);
  }

  function draw(dt) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (shake > 0) {
      shake = Math.max(0, shake - dt);
      ctx.translate(rnd(-6, 6) * shake * 2, rnd(-6, 6) * shake * 2);
    }
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#05060f');
    g.addColorStop(1, '#141a3a');
    ctx.fillStyle = g;
    ctx.fillRect(-20, -20, W + 40, H + 40);
    for (const s of stars) {
      ctx.globalAlpha = 0.3 + 0.7 * s.z;
      ctx.fillStyle = '#fff';
      ctx.fillRect(s.x, s.y, 1 + s.z * 1.5, 1 + s.z * 1.5);
    }
    ctx.globalAlpha = 1;
    // Items
    ctx.font = '22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const it of items) ctx.fillText(it.kind === 'gun' ? '⭐' : it.kind === 'shield' ? '🛡️' : '❤️', it.x, it.y);
    // Gegner
    for (const f of foes) drawFoe(f);
    // eigene Schüsse
    ctx.fillStyle = '#9ff0c8';
    for (const s of shots) ctx.fillRect(s.x - 2, s.y - 8, 4, 14);
    // Spieler
    if (!over && (P.inv <= 0 || Math.floor(P.inv * 12) % 2 === 0)) {
      if (shipIm.complete) ctx.drawImage(shipIm, P.x - SW / 2, P.y - SH / 2 - 4, SW, SH);
      if (koraIm.complete) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(P.x, P.y - 12, 8, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(koraIm, P.x - 10, P.y - 22, 20, 20);
        ctx.restore();
      }
      if (P.shield) {
        ctx.strokeStyle = 'rgba(76,201,240,.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(P.x, P.y, 34, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Trefferpunkt (Bullet-Hell-typisch winzig)
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#ff3d6e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(P.x, P.y, P.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Gegner-Kugeln
    for (const b of bullets) {
      ctx.fillStyle = b.col;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    // Partikel & Texte
    for (const p of parts) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      ctx.globalAlpha = Math.max(0, p.life * 1.6);
      ctx.fillStyle = p.col;
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    }
    parts = parts.filter((p) => p.life > 0);
    ctx.font = 'bold 16px system-ui, sans-serif';
    for (const p of pops) {
      p.life -= dt; p.y -= 30 * dt;
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.col;
      ctx.fillText(p.text, p.x, p.y);
    }
    pops = pops.filter((p) => p.life > 0);
    ctx.globalAlpha = 1;
    // Boss-Leiste
    if (boss) {
      ctx.fillStyle = 'rgba(255,255,255,.15)';
      ctx.fillRect(20, 54, W - 40, 6);
      ctx.fillStyle = '#ff5d8f';
      ctx.fillRect(20, 54, (W - 40) * Math.max(0, boss.hp / boss.max), 6);
    }
  }

  function drawFoe(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    const flash = f.flash > 0;
    if (flash) f.flash -= 1 / 60;
    if (f.type === 'rock') {
      ctx.rotate(f.rot);
      ctx.fillStyle = flash ? '#fff' : '#8a735f';
      ctx.strokeStyle = '#4c3f33';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const rr = f.r * (0.78 + 0.22 * Math.sin(i * 2.7 + f.size * 5));
        ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#6b5c50';
      ctx.beginPath();
      ctx.arc(f.r * 0.25, -f.r * 0.2, f.r * 0.22, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const col = { drone: '#ff6b6b', fan: '#ffbe0b', spinner: '#c77dff', boss: '#e64980' }[f.type];
      const r = f.r;
      ctx.fillStyle = flash ? '#fff' : col;
      ctx.strokeStyle = '#1a0f1f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      if (f.type === 'spinner') {
        ctx.rotate(f.spin || 0);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          ctx.lineTo(Math.cos(a + 0.52) * r * 0.55, Math.sin(a + 0.52) * r * 0.55);
        }
      } else {
        // Böses Schiff: zeigt nach unten
        ctx.moveTo(0, r);
        ctx.lineTo(r, -r * 0.6);
        ctx.lineTo(r * 0.35, -r * 0.25);
        ctx.lineTo(0, -r);
        ctx.lineTo(-r * 0.35, -r * 0.25);
        ctx.lineTo(-r, -r * 0.6);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // böses Auge
      ctx.fillStyle = '#1a0f1f';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(Math.max(-r * 0.12, Math.min(r * 0.12, (P.x - f.x) * 0.02)), r * 0.08, r * 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  raf = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', resize);
  };
}
