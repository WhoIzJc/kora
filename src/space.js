// 🚀 Kora im All – Bullet Hell (erstmal nur für Jesse zum Testen)
//
// 1) Werft: Kora baut ein Raumschiff. Jedes Teil braucht Punkte aus echten Quests in einer Kategorie
//    (gezählt ab dem Moment, wo das vorige Teil fertig ist). state.ship = { step, base: { cat: Punkte } }
// 2) Spiel: Endlos-Modus (3 Story-Level kommen später). Finger ziehen = fliegen, Kora schießt von selbst.
//
// Balancing Werft: 6 Teile, zusammen ~620 P ≈ eine gute Woche normales Spielen.
import { allTimePoints, loadState } from './store.js';
import { categories } from './categories.js';
import { esc } from './util.js';
import { mjGameHelp, mjGameBuddy } from './minijesse.js';

const BASE = import.meta.env.BASE_URL;

// Nur für mich (Jesse) – später für alle
export const spaceAllowed = () => true; // 🚀 für alle freigeschaltet
// 🛠️ Test-Werkzeug nur für Jesse
export const spaceDev = (state) => (state?.name || '').trim().toLowerCase() === 'jesse';
// 🎁 Zum Start: Wer bis einschließlich 17.12.2026 reinschaut, bekommt das Raumschiff geschenkt
export const SHIP_FREE_UNTIL = new Date('2026-12-18T00:00:00').getTime();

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
export function freeShip(state) {
  if (shipDone(state) || Date.now() >= SHIP_FREE_UNTIL) return false;
  state.ship = { step: SHIP_STEPS.length, base: {}, free: true };
  return true;
}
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
      <strong class="ship-dev-h">🚀 Spiel</strong>
      <div class="ship-dev-all"><button data-g="dev-god">${state.spaceGod ? "🛡️ Unverwundbar: AN" : "Unverwundbar: aus"}</button><button data-g="dev-skip">${state.spaceSkip ? "⏩ Etappen ab Boss: AN" : "Etappen ab Boss: aus"}</button></div>
      <strong class="ship-dev-h">🐱 Garfungle</strong>
      <div class="ship-dev-all"><button data-g="dev-uli">${state.spaceAsUli ? "🐱 Ulis Ende: AN" : "Ulis Ende: aus"}</button><button data-g="dev-pet">${state.garfPet ? "🛋️ Wohnt bei mir: AN" : "Wohnt bei mir: aus"}</button></div>
      <strong class="ship-dev-h">🍓 Geschichte</strong>
      <div class="ship-dev-all">
        <button data-g="dev-story" data-n="0">Zurück auf Anfang</button>
        <button data-g="dev-story" data-n="1">E1 ✓</button>
        <button data-g="dev-story" data-n="2">E1–2 ✓</button>
        <button data-g="dev-story" data-n="3">alle ✓</button>
      </div>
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
};

// Die drei Etappen der Geschichte + Endlos. Der Boss der Etappe kommt nach `time` Sekunden.
// Balancing: Etappe 1 ≈ 1–2 min, Etappe 3 ≈ 3 min mit einem harten Boss (Kugeln 1 Schaden, Boss-HP fest).
export const LEVELS = {
  l1: { n: 1, time: 45, diff: (t) => 1 + t / 70, boss: 'thief', mix: [['rock', 0.55], ['drone', 0.33], ['fan', 0.12]] },
  l2: { n: 2, time: 50, diff: (t) => 1.1 + t / 80, boss: 'gang', cats: true, mix: [['rock', 0.22], ['drone', 0.36], ['fan', 0.27], ['spinner', 0.15]] },
  l3: { n: 3, time: 35, diff: (t) => 1.25 + t / 80, boss: 'garf', cats: true, reveal: true, mix: [['rock', 0.22], ['drone', 0.33], ['fan', 0.28], ['spinner', 0.17]] },
  endless: { n: 0, diff: (t) => 1 + t / 40, boss: 'mother' },
};
const BOSSES = {
  mother: { name: '⚠️ MUTTERSCHIFF!', hp: 260, r: 46, col: '#e64980', pts: 1500 },
  thief: { name: '⚠️ DAS DIEBES-SCHIFF!', hp: 200, r: 46, col: '#4c5563', pts: 2000 },
  gang: { name: '⚠️ DIE SCHNURR-BANDE!', hp: 290, r: 50, col: '#ff8fb1', pts: 3000, cat: true },
  garf: { name: '😾 GARFUNGLE DER ZERSTÖRER!', hp: 800, r: 54, pts: 6000 },
};
const garfIm = (n) => {
  const im = new Image();
  im.src = `${BASE}space/garfungle-${n}.webp`;
  return im;
};

// Schiff einmal als Bild rendern (fürs Canvas)
function shipImage() {
  const svg = shipSvg(SHIP_STEPS.length, 120).replace(/<image[^>]*\/>/, '').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
  const im = new Image();
  im.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  return im;
}

export function runSpace(field, { hud, end }, mode = 'endless', opts = {}) {
  const L = LEVELS[mode] || LEVELS.endless;
  const story = mode !== 'endless';
  const god = !!loadState().spaceGod; // 🛠️ Test: unverwundbar
  const cv = document.createElement('canvas');
  cv.className = 'space-cv';
  field.appendChild(cv);
  const ctx = cv.getContext('2d');
  const mj = mjGameHelp(loadState()) ? mjGameBuddy(field) : null; // 🧑 Jesse hilft mit
  let mjShieldT = 0, mjHeartT = 0;
  const shipIm = shipImage();
  const koraIm = new Image();
  koraIm.src = `${BASE}kora/stand.webp`;
  const gFly = L.boss === 'garf' ? garfIm('fly') : null;
  const gDizzy = L.boss === 'garf' ? garfIm('dizzy') : null;
  let faller = null; // besiegter Garfungle, der wegtrudelt
  let bossDone = false;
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
  const LIVES = (story ? 4 : 3) + (mj ? 1 : 0); // 🧑 Extra-Leben von Jesse
  const P = { x: W / 2, y: H - 120, r: 4, lives: LIVES, stars: 0, inv: 2, gun: opts.atBoss ? 3 : story ? 2 : 1, shield: mj ? 1 : 0, cool: 0 };
  const SW = 56, SH = 65; // Schiffsgröße
  let shots = [], bullets = [], foes = [], items = [], parts = [], pops = [];
  const stars = Array.from({ length: 80 }, () => ({ x: Math.random() * W, y: Math.random() * H, z: rnd(0.2, 1) }));
  let score = 0, t = opts.atBoss ? L.time - 2 : 0, spawnT = 0, bossAt = story ? L.time : 55, boss = null, shake = 0;
  let raf = 0, last = performance.now(), over = false, paused = false, revealed = !L.reveal;

  // Steuerung: relativ ziehen, damit der Finger das Schiff nicht verdeckt
  let drag = null;
  const down = (e) => {
    drag = { x: e.clientX, y: e.clientY, px: P.x, py: P.y };
    try {
      field.setPointerCapture?.(e.pointerId);
    } catch {
      /* kein echter Zeiger (z. B. synthetisches Event) */
    }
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

  const diff = () => L.diff(t); // wird mit der Zeit schwerer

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
    if (L.cats && type !== 'rock') f.cat = true; // die Schnurr-Bande hat Ohren 🐱
    f.max = f.hp;
    foes.push(f);
  }
  function spawnBoss() {
    const B = BOSSES[L.boss];
    boss = { type: 'boss', kind: L.boss, col: B.col, cat: B.cat, x: W / 2, y: -90, vx: 60, vy: 60, r: B.r, hp: B.hp * (story ? 1 : diff()), t: 0, cd: 1.2, spin: 0, pts: B.pts, said: 0 };
    boss.max = boss.hp;
    foes.push(boss);
    pop(B.name, W / 2, H * 0.3, '#ff6b6b', 2.4);
    shake = 0.3;
  }
  const say = (f, text) => pop(text, f.x, f.y + f.r + 26, '#ffe48f', 2);
  // Boss-Muster
  function bossAI(f, dt) {
    f.vy = f.y < 120 ? 60 : 0;
    f.spin += dt;
    const k = f.kind;
    const hpr = f.hp / f.max;
    if (k === 'mother') {
      const phase = Math.floor(f.t / 6) % 3;
      if (phase === 0) {
        f.cd = 0.1;
        for (let i = 0; i < 4; i++) fire(f.x, f.y + 10, f.spin * 2.2 + (i * Math.PI) / 2, 140, '#c77dff', 5);
      } else if (phase === 1) {
        f.cd = 0.9;
        const a = aim(f.x, f.y);
        for (let i = 0; i < 9; i++) fire(f.x, f.y + 20, a + (i - 4) * 0.14, 210, '#ffbe0b');
      } else {
        f.cd = 1.1;
        for (let i = 0; i < 22; i++) fire(f.x, f.y, (i / 22) * Math.PI * 2 + f.spin, 120, '#ff5d8f', 6);
      }
    } else if (k === 'thief') {
      if (Math.floor(f.t / 5) % 2 === 0) {
        f.cd = 0.55;
        const a = aim(f.x, f.y);
        for (let i = -1; i <= 1; i++) fire(f.x, f.y + 24, a + i * 0.12, 200, '#ff6b6b');
      } else {
        f.cd = 1.2;
        const a = aim(f.x, f.y);
        for (let i = 0; i < 7; i++) fire(f.x, f.y + 24, a + (i - 3) * 0.2, 160, '#ffbe0b');
      }
    } else if (k === 'gang') {
      const phase = Math.floor(f.t / 6) % 3;
      if (phase === 0) {
        f.cd = 0.13;
        for (let i = 0; i < 2; i++) fire(f.x, f.y + 10, f.spin * 2.4 + i * Math.PI, 120, '#ff8fb1', 5);
      } else if (phase === 1) {
        f.cd = 1.25;
        for (let i = 0; i < 15; i++) fire(f.x, f.y, (i / 15) * Math.PI * 2 + f.spin, 115, '#c77dff', 6);
      } else {
        f.cd = 3;
        if (foes.length < 7) { spawn('drone', { x: f.x - 50 }); spawn('drone', { x: f.x + 50 }); }
        const a = aim(f.x, f.y);
        for (let i = -1; i <= 1; i++) fire(f.x, f.y + 24, a + i * 0.16, 175, '#ffbe0b');
      }
    } else if (k === 'garf') {
      // Phase 1: Orb-Wirbel · Phase 2: Pfoten-Sturm (jagt dich) · Phase 3: Wut
      if (hpr > 0.66) {
        if (f.said < 1) { f.said = 1; say(f, 'Miau-ha-ha! Die Erdbeeren gehören MIR!'); }
        f.cd = 1;
        f.ring = (f.ring || 0) + 1;
        for (let i = 0; i < 11; i++) fire(f.x, f.y + 10, (i / 11) * Math.PI * 2 + f.ring * 0.28, 105, '#ff8fb1', 8);
        if (f.ring % 2) { const a = aim(f.x, f.y); for (let i = -2; i <= 2; i++) fire(f.x, f.y + 20, a + i * 0.16, 170, '#ffbe0b'); }
      } else if (hpr > 0.33) {
        if (f.said < 2) { f.said = 2; say(f, 'Die waren SO lecker! 😋'); }
        f.vx = Math.max(-130, Math.min(130, (P.x - f.x) * 1.3));
        f.cd = 0.12;
        for (let i = 0; i < 2; i++) fire(f.x, f.y + 10, f.spin * 2.8 + i * Math.PI, 125, '#ff8fb1', 5.5);
      } else {
        if (f.said < 3) { f.said = 3; say(f, 'GRRR! Jetzt werd ich SAUER! 😾'); shake = 0.5; }
        f.vx = Math.max(-80, Math.min(80, (P.x - f.x)));
        f.cd = 0.9;
        f.ring = (f.ring || 0) + 1;
        const n = 16;
        for (let i = 0; i < n; i++) fire(f.x, f.y, (i / n) * Math.PI * 2 + (f.ring % 2 ? Math.PI / n : 0), 120, f.ring % 2 ? '#ff5d8f' : '#c77dff', 6);
        if (f.ring % 3 === 0) { const a = aim(f.x, f.y); for (let i = 0; i < 5; i++) fire(f.x, f.y + 20, a + (i - 2) * 0.15, 190, '#ffbe0b'); }
      }
    }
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
      bossAI(f, dt);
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
    const kind = big ? 'gun' : r < 0.055 ? 'gun' : r < (story ? 0.095 : 0.08) ? 'shield' : r < (story ? 0.12 : 0.095) ? 'heart' : L.boss === 'thief' && r < 0.15 ? 'berry' : null;
    if (kind) items.push({ kind, x, y, vy: 70, full: big });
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
      if (story) {
        // Etappe geschafft!
        bossDone = true;
        foes.forEach((o) => o !== f && !o.dead && (o.dead = true, boom(o.x, o.y, '#ff9a2e', 8)));
        if (f.kind === 'garf') faller = { x: f.x, y: f.y, vy: -160, rot: 0 };
        pop(f.kind === 'garf' ? 'GARFUNGLE BESIEGT! 🍓' : 'GESCHAFFT! 🎉', W / 2, H * 0.35, '#2ec27e', 2.6);
        over = true;
        setTimeout(() => end(Math.floor(score), { win: true }), 2400);
        return;
      }
      drop(f.x, f.y, true);
      items.push({ kind: 'heart', x: f.x + 30, y: f.y, vy: 70 });
      pop('MUTTERSCHIFF ZERSTÖRT! 🎉', W / 2, H * 0.35, '#2ec27e', 2.2);
    } else drop(f.x, f.y);
  }
  function hit() {
    if (P.inv > 0 || god) return;
    if (P.shield) {
      P.shield = 0;
      P.inv = 1;
      pop('Schild weg!', P.x, P.y - 40, '#4cc9f0');
      bullets = bullets.filter((b) => Math.hypot(b.x - P.x, b.y - P.y) > 90);
      return;
    }
    P.lives--;
    if (mj && P.lives > 0) mj.say(['Aua! Weiter, du schaffst das! 💪', 'Nicht aufgeben! Ich bin da. 💛'][Math.floor(Math.random() * 2)], 'teary', 1800);
    P.inv = 2;
    P.gun = Math.max(1, P.gun - 1);
    P.stars = 0;
    shake = 0.4;
    boom(P.x, P.y, '#ff6b6b', 24);
    bullets = bullets.filter((b) => Math.hypot(b.x - P.x, b.y - P.y) > (story ? 220 : 140)); // Gnade
    navigator.vibrate?.(120);
    if (P.lives <= 0) finish();
  }
  function finish() {
    if (over) return;
    over = true;
    const line = score >= 20000 ? 'Du bist ein Ass im All! 🌌🤩' : score >= 6000 ? 'Pew pew! Das war richtig stark 🚀' : score >= 1500 ? 'Gar nicht schlecht für den Anfang 🦘' : 'Das All ist gemein … nochmal? 🥲';
    const reachedBoss = story && (!!boss || t >= L.time);
    setTimeout(() => end(Math.floor(score), { line, fail: true, reachedBoss }), 700);
  }

  // ---------- Hauptschleife
  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!over && !paused) update(dt);
    else if (bossDone) afterWin(dt);
    draw(dt);
    raf = requestAnimationFrame(tick);
  };
  // Nach dem Sieg: Sterne fliegen weiter, Garfungle trudelt weg
  function afterWin(dt) {
    for (const s of stars) { s.y += (40 + 160 * s.z) * dt; if (s.y > H) { s.y = -2; s.x = Math.random() * W; } }
    if (faller) { faller.vy += 260 * dt; faller.y += faller.vy * dt; faller.rot += 2.5 * dt; }
  }
  function update(dt) {
    t += dt;
    score += dt * 10; // überleben zählt auch
    // 🧑 Jesse baut alle 20 s ohne Schild einen neuen
    if (mj && !P.shield && (mjShieldT += dt) > 20) {
      mjShieldT = 0;
      P.shield = 1;
      pop('🛡️ von Jesse!', P.x, P.y - 40, '#4cc9f0');
      mj.say('Neuer Schild – von mir! 🛡️💛', 'proud');
    }
    // 🧑 … und wirft ab und zu ein gelbes Herz rein (gibt Punkte)
    if (mj && (mjHeartT += dt) > 7) {
      mjHeartT = -Math.random() * 4;
      items.push({ kind: 'mjheart', x: rnd(30, W - 30), y: -20, vy: 95 });
      if (Math.random() < 0.4) mj.say('Fang mein Herz! 💛', 'love', 1600);
    }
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
    if (!boss && !bossDone && t >= bossAt && !(story && foes.some((f) => f.type === 'boss'))) {
      if (!revealed && opts.beforeBoss) {
        // erst die Szene, dann der Kampf (Gegner und Kugeln verschwinden solange)
        revealed = true;
        paused = true;
        foes = [];
        bullets = [];
        drag = null;
        opts.beforeBoss(() => {
          paused = false;
          last = performance.now();
          P.inv = 2;
          spawnBoss();
        });
        return;
      }
      spawnBoss();
    }
    spawnT -= dt;
    if (spawnT <= 0) {
      spawnT = (boss ? (story ? 4.5 : 2.4) : story ? 1.2 : 1.15) / Math.sqrt(d);
      if (L.mix) {
        let r = Math.random();
        const [type] = L.mix.find(([, w]) => (r -= w) <= 0) || L.mix[0];
        spawn(type, type === 'rock' ? { size: rnd(0.7, 1.25) } : {});
      } else {
        const r = Math.random();
        if (r < 0.42) spawn('rock', { size: rnd(0.7, 1.25) });
        else if (r < 0.72) spawn('drone');
        else if (r < 0.9 || d < 1.6) spawn('fan');
        else spawn('spinner');
        if (d > 2.2 && Math.random() < 0.3) spawn('drone');
      }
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
      if (Math.hypot(b.x - P.x, b.y - P.y) < b.r * 0.6 + P.r) { b.gone = true; hit(); } // nur der helle Kern trifft
    }
    bullets = bullets.filter((b) => !b.gone && b.x > -20 && b.x < W + 20 && b.y > -40 && b.y < H + 20);
    for (const it of items) {
      it.y += it.vy * dt;
      if (Math.hypot(it.x - P.x, it.y - P.y) < 30) {
        it.got = true;
        if (it.kind === 'gun') {
          // 2 ⭐ für eine Kanonen-Stufe (Boss-Sterne zählen doppelt)
          if (P.gun >= 4) { score += 300; pop('+300', P.x, P.y - 40, '#ffe48f'); }
          else {
            P.stars += it.full ? 2 : 1;
            if (P.stars >= 2) { P.stars = 0; P.gun++; pop(P.gun === 4 ? 'MAX POWER!' : 'Power up!', P.x, P.y - 40, '#ffe48f'); }
            else pop('⭐ 1/2', P.x, P.y - 40, '#ffe48f');
          }
        }
        if (it.kind === 'shield') { P.shield = 1; pop('Schild!', P.x, P.y - 40, '#4cc9f0'); }
        if (it.kind === 'berry') { score += 100; pop('🍓 +100', P.x, P.y - 40, '#ff8fb1'); }
        if (it.kind === 'mjheart') { score += 300; pop('💛 +300', P.x, P.y - 40, '#ffd43b'); }
        if (it.kind === 'heart') { if (P.lives < LIVES) P.lives++; else score += 500; pop('❤️', P.x, P.y - 40); }
      }
    }
    items = items.filter((i) => !i.got && i.y < H + 30);
    const prog = story ? (boss ? ' · 😾' : ` · ${Math.min(99, Math.floor((t / L.time) * 100))} %`) : '';
    hud(`<span>${story ? `🍓 E${L.n}${prog}` : `🚀 ${Math.floor(score).toLocaleString('de-DE')}`}</span><span>${'⚡'.repeat(P.gun)}${P.stars && P.gun < 4 ? '<small>+⭐</small>' : ''}</span><span>${'❤️'.repeat(Math.max(0, P.lives))}${'🤍'.repeat(LIVES - Math.max(0, P.lives))}</span>`);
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
    for (const it of items) ctx.fillText(it.kind === 'gun' ? '⭐' : it.kind === 'shield' ? '🛡️' : it.kind === 'berry' ? '🍓' : it.kind === 'mjheart' ? '💛' : '❤️', it.x, it.y);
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
    if (faller && gDizzy?.complete) {
      ctx.save();
      ctx.translate(faller.x, faller.y);
      ctx.rotate(faller.rot);
      ctx.drawImage(gDizzy, -60, -80, 120, 160);
      ctx.restore();
    }
    // Boss-Leiste
    if (boss) {
      ctx.fillStyle = 'rgba(255,255,255,.15)';
      const hudEl = field.querySelector('.game-hud');
      const by = hudEl ? hudEl.offsetTop + hudEl.offsetHeight + 8 : 54;
      ctx.fillRect(20, by, W - 40, 6);
      ctx.fillStyle = '#ff5d8f';
      ctx.fillRect(20, by, (W - 40) * Math.max(0, boss.hp / boss.max), 6);
    }
  }

  function drawFoe(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    const flash = f.flash > 0;
    if (flash) f.flash -= 1 / 60;
    if (f.kind === 'garf') {
      // Garfungle selbst: fliegt mit geballten Fäusten, wackelt bei Treffern
      const w = 150, h = 113;
      const jit = flash ? rnd(-3, 3) : 0;
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = '#ff8fb1';
      ctx.beginPath();
      ctx.arc(0, 0, f.r + 8 + Math.sin(f.t * 6) * 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      if (gFly?.complete) ctx.drawImage(gFly, -w / 2 + jit, -h / 2, w, h);
      ctx.restore();
      return;
    }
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
      const col = f.col || { drone: '#ff6b6b', fan: '#ffbe0b', spinner: '#c77dff', boss: '#e64980' }[f.type];
      const r = f.r;
      if (f.cat && f.type !== 'spinner') {
        // Katzenohren 🐱 (Schiff zeigt nach unten, Ohren also oben)
        ctx.fillStyle = flash ? '#fff' : col;
        ctx.strokeStyle = '#1a0f1f';
        ctx.lineWidth = 3;
        for (const sx of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(sx * r * 0.2, -r * 0.7);
          ctx.lineTo(sx * r * 0.45, -r * 1.35);
          ctx.lineTo(sx * r * 0.7, -r * 0.55);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }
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
      if (f.kind === 'thief') {
        ctx.font = `${r * 0.55}px system-ui`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🍓', -r * 0.5, -r * 0.35);
        ctx.fillText('🍓', r * 0.5, -r * 0.35);
      }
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

  field.__pause = (on) => {
    paused = on;
    if (!on) last = performance.now();
  };
  raf = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', resize);
  };
}
