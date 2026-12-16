// 🧑 Mini-Jesse – ein kleiner Jesse, der bei Hanna in der App wohnt.
// – sitzt/liegt auf der Tab-Leiste, auf Koras Sprechblase oder auf einer Karte
// – schläft von 4 bis 13 Uhr, sonst ist er wach und wechselt immer mal die Pose
// – antippen = mit ihm reden, gedrückt halten / drüberstreichen = streicheln
// – mischt sich ab und zu in Koras Gespräche ein
// Live bei Hanna; Jesse kann ihn weiter simulieren (Profil → „Hanna simulieren“).
import { loadState, saveState, todayPoints, dayKey } from './store.js';
import { esc, toastLift, onToastChange, isDevName } from './util.js';

const BASE = import.meta.env.BASE_URL;
export const bodySrc = (p) => `${BASE}minijesse/body-${p}.webp`;
export const faceSrc = (f) => `${BASE}minijesse/face-${f}.webp`;
const HN = 'Hanna'; // er redet immer mit Hanna – auch in Jesses Simulation

// Für Hanna freischalten: true setzen
export const MJ_LIVE = true;
const lower = (s) => String(s?.name || '').trim().toLowerCase();
export const mjSimAllowed = (s) => isDevName(s?.name);
const isHanna = (s) => MJ_LIVE && lower(s) === 'hanna';
const isSim = (s) => mjSimAllowed(s) && !!s.simHanna;
// Hanna: erst nach der Vorstellung (Kora beichtet, er kommt in den Bildschirm) wohnt er wirklich hier.
// Simulation: immer da – außer während „🎬 Vorstellung nochmal“ läuft.
export const mjActive = (s) => !!s && ((isHanna(s) && !!s.mjMet) || (isSim(s) && !s.mjSimReveal));
// 🎮 In den Spielen hilft er heimlich mit (bei Hanna + in Jesses Simulation)
export const MJ_GAME_LIVE = true;
export const mjGameHelp = (s) => mjActive(s) && (isSim(s) || (MJ_GAME_LIVE && isHanna(s)));
let revealAt = 0; // weggeklickt? → frühestens nach 2 Minuten wieder von selbst
export const mjRevealDue = (s) => !!s && ((isHanna(s) && !s.mjMet) || (isSim(s) && !!s.mjSimReveal)) && Date.now() - revealAt > 120000;
export function mjRevealClaim() {
  revealAt = Date.now();
  // Simulation: Merker gleich löschen – klickt man die Vorstellung weg, ist er danach einfach wieder da
  const st = loadState();
  if (isSim(st) && st.mjSimReveal) {
    st.mjSimReveal = undefined;
    saveState(st);
  }
}

const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const clock = () => new Date().toTimeString().slice(0, 5);

// ---------------------------------------------------------------- Posen
// h = Höhe in px · at = wo er so sein kann (bar = Tab-Leiste, kora = auf Koras Sprechblase, card = auf einer Karte)
// fx = Effekt (zzz, notes, steam) · kind = sit/lie (für Streichel- und Jubel-Posen)
export const POSES = {
  sit: { h: 84, at: ['bar', 'kora', 'card'], kind: 'sit', label: 'Sitzen' },
  'sit-content': { h: 84, at: ['bar', 'kora', 'card'], kind: 'sit', label: 'Zufrieden' },
  'sit-laugh': { h: 84, at: ['bar', 'kora', 'card'], kind: 'sit', label: 'Lachen' },
  'sit-cheer': { h: 84, at: ['bar', 'kora', 'card'], kind: 'sit', fx: 'bang', label: 'Jubeln' },
  'sit-wow': { h: 84, at: ['bar', 'kora', 'card'], kind: 'sit', fx: 'bang', label: 'Staunen' },
  'sit-oh': { h: 84, at: ['bar', 'kora', 'card'], kind: 'sit', label: 'Oh?' },
  'sit-doze': { h: 84, at: ['bar', 'kora'], kind: 'sit', fx: 'zzz', sleep: true, label: 'Eingenickt' },
  'side-relax': { h: 80, at: ['bar', 'card'], kind: 'sit', label: 'Chillen' },
  'hug-knees': { h: 80, at: ['bar', 'kora', 'card'], kind: 'sit', label: 'Knie umarmen' },
  'hug-sleepy': { h: 80, at: ['bar', 'kora'], kind: 'sit', label: 'Müde' },
  'hug-sleep': { h: 80, at: ['bar', 'kora'], kind: 'sit', fx: 'zzz', sleep: true, label: 'Schläft (sitzend)' },
  blanket: { h: 76, at: ['bar', 'card'], kind: 'sit', label: 'Kuscheldecke' },
  mug: { h: 82, at: ['bar', 'kora', 'card'], kind: 'sit', fx: 'steam', label: 'Tee' },
  strawberry: { h: 84, at: ['bar', 'kora', 'card'], kind: 'sit', label: 'Erdbeere' },
  lie: { h: 62, at: ['card', 'bar', 'kora'], kind: 'lie', label: 'Liegen' },
  'lie-smile': { h: 62, at: ['card', 'bar', 'kora'], kind: 'lie', label: 'Liegen (lächelt)' },
  'lie-laugh': { h: 62, at: ['card', 'bar', 'kora'], kind: 'lie', fx: 'bang', label: 'Liegen (lacht)' },
  'lie-bored': { h: 60, at: ['card', 'bar'], kind: 'lie', label: 'Gelangweilt' },
  'lie-sleep': { h: 56, at: ['card', 'bar'], kind: 'lie', fx: 'zzz', sleep: true, label: 'Schläft (liegend)' },
  'lean-back': { h: 82, at: ['bar', 'card'], kind: 'sit', label: 'Zurücklehnen' },
  meditate: { h: 78, at: ['bar', 'kora', 'card'], kind: 'sit', label: 'Meditieren' },
  book: { h: 82, at: ['bar', 'kora', 'card'], kind: 'sit', label: 'Lesen' },
  laptop: { h: 82, at: ['bar', 'kora', 'card'], kind: 'sit', label: 'Laptop' },
  phone: { h: 82, at: ['bar', 'kora', 'card'], kind: 'sit', label: 'Handy' },
  music: { h: 82, at: ['bar', 'kora', 'card'], kind: 'sit', fx: 'notes', label: 'Musik' },
  star: { h: 82, at: ['bar', 'kora', 'card'], kind: 'sit', label: 'Stern-Kissen' },
  grumpy: { h: 82, at: ['bar', 'kora', 'card'], kind: 'sit', label: 'Grummelig' },
  burrito: { h: 66, at: ['bar', 'card'], kind: 'lie', fx: 'zzz', sleep: true, label: 'Decken-Burrito' },
};

// Wie weit er unter die Kante rutscht (Anteil der Höhe): Bei den Sitz-Posen sitzt der Po
// auf der Kante und die Beine baumeln vorne runter; die anderen sitzen/liegen obendrauf.
const DANGLE = ['sit', 'sit-content', 'sit-laugh', 'sit-cheer', 'sit-wow', 'sit-oh', 'sit-doze'];
// je Pose einzeln auf der Leiste nachgemessen (Po bzw. Arme genau auf der Kante)
const SEAT = {
  sit: 0.25, 'sit-content': 0.25, 'sit-laugh': 0.245, 'sit-cheer': 0.245, 'sit-wow': 0.245, 'sit-oh': 0.25, 'sit-doze': 0.26,
  'side-relax': 0.09, 'hug-knees': 0.08, 'hug-sleepy': 0.11, 'hug-sleep': 0.11, 'lean-back': 0.08, grumpy: 0.11,
  mug: 0.11, strawberry: 0.11, meditate: 0.11, book: 0.11, laptop: 0.11, phone: 0.11, star: 0.11, music: 0.1,
  blanket: 0.06, burrito: 0.06,
  lie: 0.07, 'lie-smile': 0.07, 'lie-laugh': 0.07, 'lie-bored': 0.07, 'lie-sleep': 0.07,
};
const seatOf = (pose) => SEAT[pose] ?? 0.08;
export const seatPx = (pose) => Math.round(seatOf(pose) * (POSES[pose]?.h || 84));

// Welche Posen zu welcher Tageszeit
const POOLS = {
  sleep: ['burrito', 'lie-sleep', 'hug-sleep', 'sit-doze', 'burrito', 'lie-sleep'],
  wake: ['blanket', 'mug', 'hug-sleepy', 'sit-content', 'mug'],
  day: ['laptop', 'book', 'phone', 'sit', 'side-relax', 'lie', 'lie-smile', 'strawberry', 'music', 'sit-content', 'meditate', 'laptop'],
  evening: ['music', 'star', 'strawberry', 'mug', 'lie', 'lie-smile', 'book', 'meditate', 'lean-back', 'sit', 'hug-knees', 'side-relax'],
  late: ['mug', 'blanket', 'music', 'lie-bored', 'hug-knees', 'phone', 'lean-back', 'book', 'star'],
  night: ['hug-sleepy', 'blanket', 'lie-bored', 'phone', 'lean-back', 'mug', 'hug-knees'],
};

// ---------------------------------------------------------------- Tagesablauf
let wokeUntil = 0; // kurz aufgeweckt (morgens)
export function mjAsleep(s) {
  const t = s?.mjTime;
  if (t === 'wach') return false;
  if (t === 'schlaf') return Date.now() > wokeUntil;
  const h = new Date().getHours();
  return h >= 4 && h < 13 && Date.now() > wokeUntil;
}
function phase(s) {
  if (mjAsleep(s)) return 'sleep';
  if (Date.now() < wokeUntil) return 'wake';
  const d = new Date();
  const h = d.getHours() + d.getMinutes() / 60;
  if (h >= 13 && h < 13.75) return 'wake';
  if (h >= 13 && h < 17) return 'day';
  if (h >= 17 && h < 21) return 'evening';
  if (h >= 21) return 'late';
  if (h < 4) return 'night';
  return 'day'; // (Test: tagsüber wach erzwungen)
}

// ---------------------------------------------------------------- Sprüche
const IDLE = {
  wake: ['*gääähn* … Guten Morgen! ☀️ … ja, 13 Uhr ist Morgen.', 'Erstmal Tee. Dann reden. 🍵', 'Bin wach. Glaub ich. 😴'],
  day: [
    `${HN}, trink mal was! 💧`,
    'Ich code grad was Geheimes. 🤫 … okay, es ist ein Erdbeer-Zähler.',
    'Weißt du, was du heute noch schaffst? Alles. 💪',
    'Kora hat mir grad einen Quokka-Fakt erzählt. Schon wieder. 🦘',
    'Ich sitz hier nur so rum. Sehr wichtige Arbeit.',
    `Du bist heute wieder richtig cool, ${HN}. 😎`,
    'Mir ist langweilig. Mach mal eine Quest, ich will jubeln! 📣',
  ],
  evening: [
    'Feierabend-Modus: aktiviert. 🛋️',
    `Ich hab dich heute vermisst, ${HN}. Na ja, ich war die ganze Zeit hier. Trotzdem. 💛`,
    'Wollen wir nachher was zusammen anschauen? 🍿',
    '🎶 *summt leise vor sich hin*',
    'Kleiner Stinker. 😌 … sorry, das musste raus.',
  ],
  late: ['Noch ein Tee und dann ab ins Bett? 🍵', `${HN} … wird’s nicht langsam Zeit fürs Bett? 👀`, 'Ich bin noch kein bisschen müde. *gähn* … okay, ein bisschen.'],
  night: [`${HN}?! Es ist mitten in der Nacht! 😳`, 'Wir sollten echt schlafen. Du zuerst. … nein, du.', 'Psst. Kora schläft schon. 🤫'],
  sleep: ['zZz … 😴', '*schnarch* … 😴', 'mmh … Erdbeeren … zZz', `… ${HN} … 💛 … zZz`, '… nein, die Pizza gehört mir … zZz'],
};
const NY_LINES = {
  '12-31': [
    'Heute Nacht wird geknallt! 🎆 … also, ich knall nicht. Ich guck nur zu.',
    `Mein Vorsatz fürs neue Jahr: noch mehr Zeit mit dir, ${HN}. 💛 … geht das überhaupt?`,
    'Ich hab Bleigießen gegoogelt. Bei mir kam ein Herz raus. Zufall? 🫠',
    'Countdown-Training: 3 … 2 … 1 … *Konfetti fehlt* … okay, nochmal heute Nacht. 🎊',
  ],
  '01-01': [
    `FROHES NEUES, ${HN}! 🥂💛`,
    'Erster Tag im neuen Jahr und ich hab dich schon wieder lieb. Gutes Jahr bis jetzt. 😌',
    'Mein Vorsatz: jeden Tag mindestens einmal winken. 👋 Erledigt. Läuft.',
  ],
};
const PAGE_LINES = {
  quests: ['Welche Quest machst du als Nächstes? 👀', 'Ich würd die da nehmen. Die mit den meisten Punkten. 😏'],
  journal: ['Ich les nicht mit. Versprochen. 🙈', 'Schreib was Schönes rein! ✍️'],
  kapseln: ['Kauf dir was Schönes! 🛍️', 'Ooh, der Kapselautomat. Viel Glück! 🍀'],
  freunde: ['Grüß die anderen von mir! 👋', 'Wer ist diese Woche vorne? … ach, egal, du bist eh die Beste.'],
  profil: ['Schickes Profil. 😌', 'Dein Level … ich zähl nicht mit. Doch, tu ich. 📈'],
};
const SLEEP_TAP = ['mmh … noch 5 Minuten … 😴', `… ${HN}? … zZz`, '*dreht sich um* … zZz', 'Nicht jetzt … ich träum grad was Schönes … 💤', '… is’ noch dunkel … zZz'];
const PET_AWAKE = ['Hehe, das kitzelt! 😄', 'Mehr! … also, nur wenn du willst. 😳', 'Okay, das ist ab jetzt mein Lieblingsplatz. 💛', '*schnurrt* … Moment, ich bin keine Katze. 😅', 'Du darfst das öfter machen.'];
const PET_SLEEP = ['mmh … 😌 zZz', '*lächelt im Schlaf* 💛', '… schön … zZz'];
const POINT_LINES = [
  (p) => `Wuhuu! +${p}! 🎉`,
  (p) => `+${p}?! Ich bin so stolz auf dich! 🥹`,
  () => 'Ich hab’s gesehen! Stark! 💪',
  () => `Go ${HN}, go! 📣`,
  () => 'Und wieder eine! Du bist eine Maschine. 🤖💛',
];

// ---------------------------------------------------------------- Element
let el = null, img = null, bubble = null;
let base = null; // { pose, at, slot, host }
let baseUntil = 0;
let temp = null; // { pose, until } (Jubel, Grummeln …)
let petting = false;
let chatAt = Date.now() + 25000 + Math.random() * 20000;
let lastSleep = null;
let ticker = null;
let hooks = { openDialog: null };
export function setMjHooks(h) {
  hooks = { ...hooks, ...h };
}

function curPose() {
  if (petting) return petPose();
  if (temp && Date.now() < temp.until) return temp.pose;
  return base?.pose || 'sit';
}
function petPose() {
  const k = POSES[base?.pose]?.kind;
  if (POSES[base?.pose]?.sleep) return base.pose; // schläft weiter – lächelt nur
  if (k === 'lie') return 'lie-smile';
  return DANGLE.includes(base?.pose) ? 'sit-content' : 'star'; // gleiche Sitzhöhe – kein Sprung
}

function build() {
  el = document.createElement('div');
  el.className = 'mj';
  el.innerHTML = `
    <img class="mj-img" alt="" draggable="false" />
    <span class="mj-hit"></span>
    <span class="mj-fx" aria-hidden="true"><i></i><i></i><i></i></span>
    <span class="mj-bubble" hidden></span>`;
  el.setAttribute('role', 'button');
  el.setAttribute('aria-label', 'Mini-Jesse – antippen zum Reden, halten zum Streicheln');
  img = el.querySelector('.mj-img');
  bubble = el.querySelector('.mj-bubble');
  img.addEventListener('load', place);
  wire();
}

function show() {
  if (!el) return;
  const pose = curPose();
  const p = POSES[pose] || POSES.sit;
  const src = bodySrc(pose);
  if (img.getAttribute('src') !== src) img.setAttribute('src', src);
  el.style.setProperty('--h', `${p.h}px`);
  el.style.setProperty('--seat', `${seatPx(pose)}px`);
  el.dataset.fx = petting && !POSES[base?.pose]?.sleep ? '' : p.fx || '';
  el.classList.toggle('is-sleep', !!p.sleep);
  el.classList.toggle('is-pet', petting);
  place();
}

// ---------------------------------------------------------------- Wo sitzt er?
const visible = (r, minTop = 80) => r.width > 0 && r.top > minTop && r.top < window.innerHeight - 170;
function koraHost() {
  const b = document.querySelector('#app section.kora .kora-bubble');
  if (!b) return null;
  const r = b.getBoundingClientRect();
  return r.width > 200 && r.bottom > 60 && r.top < window.innerHeight - 260 ? b : null;
}
// Ist der Platz über der Karten-Kante frei? (keine Knöpfe, kein Text drunter)
const HARD = 'button, a, input, textarea, select, label, [data-action], [data-dialog], img, svg, canvas, video, .tabbar, .garf-home, .mj-sim';
// Liegt an dieser Stelle wirklich Text? (nicht nur ein breiter Absatz mit Luft daneben)
function textAt(node, x, y) {
  const range = document.createRange();
  range.selectNodeContents(node);
  for (const q of range.getClientRects()) if (x >= q.left - 6 && x <= q.right + 6 && y >= q.top - 4 && y <= q.bottom + 4) return true;
  return false;
}
// Zählt, wie viele Stellen sein Platz verdecken würde (0 = frei)
function seatCost(card, slot, h) {
  const r = card.getBoundingClientRect();
  const w = h * 0.8;
  const x0 = slot === 'l' ? r.left + 14 : r.right - 14 - w;
  const y0 = r.top - h + 6;
  if (y0 < 70) return 99;
  if (el) el.style.pointerEvents = 'none';
  let cost = 0;
  for (const fx of [0.12, 0.5, 0.88]) {
    for (const fy of [0.08, 0.4, 0.72]) {
      const x = x0 + w * fx, y = y0 + (h - 8) * fy;
      const hit = document.elementFromPoint(x, y);
      if (!hit || hit === card || card.contains(hit)) continue;
      if (hit.closest(HARD) || (hit !== document.body && hit.id !== 'app' && textAt(hit, x, y))) cost++;
    }
  }
  if (el) el.style.pointerEvents = '';
  return cost;
}
function cardHosts() {
  const root = document.getElementById('app');
  if (!root) return [];
  // direkt unter Kora ist ihr Platz (Avatar + Sprechblase) – da nicht draufsetzen
  const kb = root.querySelector('section.kora')?.getBoundingClientRect();
  const out = [];
  for (const c of root.querySelectorAll('section, article, li, a, div')) {
    const r = c.getBoundingClientRect();
    if (r.width < 220 || r.height < 56 || !visible(r)) continue;
    if (kb && kb.height && r.top - kb.bottom < 100 && r.top > kb.top) continue;
    if (c.closest('.prof-overlay, section.kora, .mj-sim, .game')) continue;
    const cs = getComputedStyle(c);
    if (parseFloat(cs.borderTopLeftRadius) < 8) continue;
    const bg = cs.backgroundColor;
    if ((bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent') && cs.backgroundImage === 'none') continue;
    if (out.some((o) => o.contains(c))) continue; // nur die äußere Karte
    out.push(c);
  }
  return out;
}
function pickAnchor(pose, prefer, { noKora = false } = {}) {
  const allowed = (POSES[pose]?.at || ['bar']).filter((a) => !(noKora && a === 'kora'));
  const garfRight = !!document.querySelector('.garf-home');
  const barSlot = () => (garfRight ? 'l' : Math.random() < 0.5 ? 'l' : 'r');
  let order;
  if (prefer) order = [prefer]; // 🛠️ Test: erzwungener Ort gilt für jede Pose
  else {
    // Zufällig, aber mit Vorliebe: bei Kora 35 %, Karte 30 %, Leiste sonst
    const w = { kora: 0.35, card: 0.3, bar: 0.35 };
    order = [...allowed].sort((a, b) => Math.random() * w[b] - Math.random() * w[a]);
  }
  for (const at of order) {
    if (at === 'kora') {
      const host = koraHost();
      if (host) return { at, slot: 'r', host };
    }
    if (at === 'card') {
      const h = POSES[pose]?.h || 84;
      const seats = [];
      for (const c of cardHosts()) for (const slot of ['l', 'r']) seats.push({ at, slot, host: c, cost: seatCost(c, slot, h) });
      const free = seats.filter((x) => x.cost === 0);
      if (free.length) return rnd(free.slice(0, 4));
      // 🛠️ Test („Karte“ erzwungen): notfalls der am wenigsten störende Platz
      if (prefer === 'card' && seats.length) return seats.sort((a, b) => a.cost - b.cost)[0];
    }
    if (at === 'bar') return { at, slot: barSlot(), host: null };
  }
  return { at: 'bar', slot: barSlot(), host: null };
}

function place() {
  if (!el || !base || !mounted) return; // ausgehängt → nicht wieder reinrutschen (Resize, Meldung, Bild geladen)
  if (base.at !== 'bar' && !(base.host && base.host.isConnected)) {
    // Seite wurde neu gezeichnet → wieder einen passenden Platz suchen
    const again = pickAnchor(base.pose, base.at);
    Object.assign(base, again);
  }
  el.dataset.at = base.at;
  el.dataset.slot = base.slot;
  const seat = base.at === 'kora' ? base.host.closest('section.kora') : null;
  document.querySelectorAll('.mj-seat').forEach((x) => x !== seat && x.classList.remove('mj-seat'));
  seat?.classList.add('mj-seat');
  if (base.at === 'bar') {
    // direkt IN der Tab-Leiste verankert – so sitzt er auf jedem Gerät exakt auf der Kante
    // (die Fensterhöhe ist auf dem iPhone je nach Safari-Leisten unzuverlässig)
    const bar = document.querySelector('.tabbar');
    const r = bar?.getBoundingClientRect();
    const onBar = !!r && r.width > r.height;
    if (onBar) {
      if (el.parentElement !== bar) bar.appendChild(el);
    } else if (el.parentElement !== document.body) document.body.appendChild(el);
    el.classList.toggle('is-onbar', onBar);
    el.classList.toggle('is-fixed', !onBar);
    el.style.top = 'auto';
    // Meldung über der Leiste? Dann hüpft er obendrauf statt dahinter
    const lift = onBar ? toastLift(bar) : 0;
    el.style.bottom = onBar ? `calc(100% - ${seatPx(curPose())}px + ${lift}px)` : '12px';
    el.style.left = base.slot === 'l' ? '6px' : 'auto';
    el.style.right = base.slot === 'r' ? '6px' : 'auto';
  } else {
    el.classList.remove('is-onbar');
    // sitzt auf der Kante einer Karte / von Koras Sprechblase – scrollt mit der Seite mit
    if (el.parentElement !== document.body) document.body.appendChild(el);
    el.classList.remove('is-fixed');
    const r = base.host.getBoundingClientRect();
    const op = (el.offsetParent || document.documentElement).getBoundingClientRect();
    const sink = seatPx(curPose());
    el.style.bottom = 'auto';
    el.style.top = `${r.top - op.top - (POSES[curPose()]?.h || 84) + sink}px`;
    const w = el.offsetWidth || (POSES[curPose()]?.h || 84) * 0.8;
    el.style.left = `${(base.slot === 'l' ? r.left + 14 : r.right - 14 - w) - op.left}px`;
    el.style.right = 'auto';
  }
}
window.addEventListener('resize', () => place());

function newBase() {
  const s = loadState();
  let pose;
  if (s.mjPose && POSES[s.mjPose]) pose = s.mjPose; // 🛠️ Test: feste Pose
  else {
    const pool = POOLS[phase(s)];
    const options = pool.filter((p) => p !== base?.pose);
    pose = rnd(options.length ? options : pool);
  }
  const hostOk = base && (base.at === 'bar' || base.host?.isConnected);
  // Bei Kora bleibt er sitzen (sonst springt die Startseite); neu zu Kora nur beim Seitenwechsel
  const stay = hostOk && !base.init && !s.mjAt && (base.at === 'kora' || ((POSES[pose]?.at || []).includes(base.at) && Math.random() < 0.65));
  base = stay ? { ...base, pose } : { pose, ...pickAnchor(pose, s.mjAt, { noKora: !!base && !base.init }) };
  pop();
  baseUntil = Date.now() + (mjAsleep(s) ? 240000 + Math.random() * 240000 : 50000 + Math.random() * 60000);
  show();
}

// kleiner „Plopp“, wenn er die Pose oder den Platz wechselt
function pop() {
  if (!el) return;
  el.classList.remove('is-enter');
  void el.offsetWidth;
  el.classList.add('is-enter');
}

// ---------------------------------------------------------------- Sprechblase
let bubbleT = null;
export function mjSay(text, ms = 4600) {
  if (!el || !bubble) return;
  bubble.textContent = text;
  bubble.hidden = false;
  // oben kein Platz (z. B. auf Koras Sprechblase) → Sprechblase seitlich
  bubble.classList.remove('is-side');
  if (bubble.getBoundingClientRect().top < 12) bubble.classList.add('is-side');
  bubble.classList.remove('is-pop');
  void bubble.offsetWidth;
  bubble.classList.add('is-pop');
  clearTimeout(bubbleT);
  bubbleT = setTimeout(() => (bubble.hidden = true), ms);
}
function idleChat() {
  const s = loadState();
  if (mjAsleep(s)) return mjSay(rnd(IDLE.sleep), 3500);
  const page = location.hash.replace('#/', '');
  if (PAGE_LINES[page] && Math.random() < 0.45) return mjSay(rnd(PAGE_LINES[page]));
  const pts = todayPoints(s);
  if (pts >= (s.dailyGoal || 100) && Math.random() < 0.3) return mjSay(`Tagesziel geschafft! Ich hab’s gesehen. 🥹🏆`);
  // 🎆 Silvester / Neujahr
  const md = dayKey().slice(5);
  if (NY_LINES[md] && Math.random() < 0.5) return mjSay(rnd(NY_LINES[md]));
  mjSay(rnd(IDLE[phase(s)] || IDLE.day));
}

// ---------------------------------------------------------------- Anfassen
let downAt = 0, downX = 0, downY = 0, petTimer = null, heartT = null, sleepTaps = [];
function heart() {
  const h = document.createElement('span');
  h.className = 'mj-heart';
  h.textContent = rnd(['💛', '💕', '🧡', '✨']);
  h.style.left = `${25 + Math.random() * 50}%`;
  el.appendChild(h);
  setTimeout(() => h.remove(), 1400);
}
function startPet() {
  if (petting) return;
  petting = true;
  show();
  heart();
  clearInterval(heartT);
  heartT = setInterval(heart, 550);
  const s = loadState();
  const day = dayKey();
  s.mjPets = s.mjPets?.day === day ? { day, n: s.mjPets.n + 1 } : { day, n: 1 };
  s.mjPetsAll = (s.mjPetsAll || 0) + 1;
  saveState(s);
  if (mjAsleep(s) && Math.random() < 0.5) mjSay(rnd(PET_SLEEP), 2600);
}
function endPet() {
  clearInterval(heartT);
  setTimeout(() => {
    if (!petting) return;
    petting = false;
    show();
    const s = loadState();
    if (!mjAsleep(s) && Math.random() < 0.45) {
      const n = s.mjPets?.n || 0;
      mjSay(n > 1 && n % 5 === 0 ? `Du hast mich heute schon ${n}-mal gestreichelt. Ich zähl mit. 😌` : rnd(PET_AWAKE));
    }
  }, 900);
}
function tap() {
  const s = loadState();
  el.classList.remove('is-hop');
  void el.offsetWidth;
  el.classList.add('is-hop');
  if (mjAsleep(s)) {
    const now = Date.now();
    sleepTaps = [...sleepTaps.filter((t) => now - t < 8000), now];
    if (sleepTaps.length >= 4) {
      // aufgeweckt 😤
      sleepTaps = [];
      wokeUntil = now + 120000;
      lastSleep = false;
      temp = { pose: 'grumpy', until: now + 6000 };
      newBase();
      mjSay(`${HN} … es ist ${clock()} Uhr. 😤 … okay, okay. Ich bin wach. Kurz.`, 5500);
      return;
    }
    mjSay(rnd(SLEEP_TAP), 2800);
    return;
  }
  hooks.openDialog?.('mj');
}
function wire() {
  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    downAt = Date.now();
    downX = e.clientX;
    downY = e.clientY;
    try {
      e.target.setPointerCapture(e.pointerId);
    } catch {
      /* egal */
    }
    clearTimeout(petTimer);
    petTimer = setTimeout(startPet, 300);
  });
  el.addEventListener('pointermove', (e) => {
    if (!downAt || petting) return;
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 10) startPet();
  });
  const up = () => {
    if (!downAt) return;
    downAt = 0;
    clearTimeout(petTimer);
    if (petting) endPet();
    else tap();
  };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', () => {
    downAt = 0;
    clearTimeout(petTimer);
    if (petting) endPet();
  });
  el.addEventListener('click', (e) => {
    e.stopPropagation();
    e.preventDefault();
  });
  el.addEventListener('contextmenu', (e) => e.preventDefault());
}

// ---------------------------------------------------------------- Ablauf
function tick() {
  const s = loadState();
  if (!el || !mjActive(s)) return;
  const sl = mjAsleep(s);
  if (lastSleep !== null && sl !== lastSleep) {
    newBase();
    if (!sl) mjSay(rnd(IDLE.wake), 5000);
  }
  lastSleep = sl;
  if (!petting && Date.now() > baseUntil && !s.mjPose) newBase();
  place();
  if (temp && Date.now() > temp.until) {
    temp = null;
    show();
  }
  if (Date.now() > chatAt) {
    chatAt = Date.now() + (sl ? 300000 + Math.random() * 240000 : 120000 + Math.random() * 180000);
    const busy = document.hidden || document.body.classList.contains('dlg-open') || document.body.classList.contains('game-open');
    if (!busy && Math.random() < 0.75) idleChat();
  }
}

// Nach jedem render(): einhängen, aushängen oder neu platzieren
export function mountMiniJesse(state, { off = false } = {}) {
  const want = mjActive(state) && !off;
  mounted = want;
  if (!want) {
    el?.remove();
    document.querySelectorAll('.mj-seat').forEach((x) => x.classList.remove('mj-seat'));
    return;
  }
  if (!el) build();
  if (!ticker) ticker = setInterval(tick, 4000);
  onToastChange(place);
  if (!base) {
    // beim ersten Mal kurz warten, bis die Seite (Bilder) steht – dann einen guten Platz suchen
    base = { pose: 'sit', at: 'bar', slot: 'l', host: null, init: true };
    baseUntil = Date.now() + 700;
    show();
    el.style.visibility = 'hidden';
    clearTimeout(initT);
    initT = setTimeout(() => {
      newBase();
      if (el) el.style.visibility = '';
    }, 700);
  } else if (state.mjPose && base.pose !== state.mjPose) newBase();
  else if (!state.mjAt && route() !== lastRoute && !petting && Math.random() < 0.45) {
    Object.assign(base, pickAnchor(base.pose));
    show();
    pop();
  } else if (state.mjAt && base.at !== state.mjAt) {
    const a = pickAnchor(base.pose, state.mjAt);
    if (a.at === state.mjAt) Object.assign(base, a);
    show();
  }
  else show();
  if (lastSleep === null) lastSleep = mjAsleep(state);
  lastRoute = route();
  // einmal am Tag: Hallo sagen 👋
  if (state.mjHello !== dayKey() && !document.body.classList.contains('dlg-open')) {
    const s = loadState();
    s.mjHello = dayKey();
    saveState(s);
    setTimeout(() => !arriving && mjSay(helloLine(s), 5200), 2200);
  }
}
let lastRoute = null;
let mounted = false;
let initT = null;
let arriving = false;

// ---------------------------------------------------------------- 🎮 Kleiner Jesse im Spiel (oben links, unter der Anzeige)
export function mjGameBuddy(field) {
  const b = document.createElement('div');
  b.className = 'game-mj';
  b.innerHTML = `<img src="${faceSrc('wink')}" alt="" draggable="false" /><span class="game-mj-say" hidden></span>`;
  field.appendChild(b);
  const im = b.querySelector('img');
  const sp = b.querySelector('span');
  let t = 0, said = false;
  const say = (text, face = 'wink', ms = 2400) => {
    said = true;
    im.src = faceSrc(face);
    sp.textContent = text;
    sp.hidden = false;
    b.classList.remove('is-pop');
    void b.offsetWidth;
    b.classList.add('is-pop');
    clearTimeout(t);
    t = setTimeout(() => {
      sp.hidden = true;
      im.src = faceSrc('wink');
    }, ms);
  };
  setTimeout(() => !said && b.isConnected && say(rnd(['Ich helf dir ein bisschen 😏', 'Psst … ich schummel für dich 🤫', `Team ${HN}! 💛`]), 'smug', 2600), 600);
  return { say };
}

// ---------------------------------------------------------------- 🎬 Sein großer Auftritt
// Kora hat gebeichtet → Schrumpfstrahler-Blitz → er fällt in den Bildschirm → „Hallo Hanna!“
export function mjArrive() {
  const s = loadState();
  if (!el || !mjActive(s)) return;
  arriving = true;
  clearTimeout(initT);
  s.mjHello = dayKey(); // heute nicht nochmal extra Hallo sagen
  saveState(s);
  wokeUntil = Date.now() + 20 * 60000; // für seinen Auftritt ist er natürlich wach
  lastSleep = false;
  temp = null;
  const zap = document.createElement('div');
  zap.className = 'mj-zap';
  zap.innerHTML = '<i></i><i></i>';
  document.body.appendChild(zap);
  setTimeout(() => zap.remove(), 1500);
  base = { pose: 'sit-wow', ...pickAnchor('sit-wow', 'kora') };
  baseUntil = Date.now() + 90000;
  show();
  el.style.visibility = 'hidden';
  setTimeout(() => {
    if (!el) return;
    el.classList.remove('is-enter');
    el.style.visibility = '';
    el.classList.add('is-arrive');
  }, 420);
  setTimeout(() => {
    if (!el) return;
    el.classList.remove('is-arrive');
    temp = { pose: 'sit-cheer', until: Date.now() + 9000 };
    show();
    for (let i = 0; i < 7; i++) setTimeout(heart, i * 160);
    mjSay(`Hallo ${HN}!! 👋💛`, 2600);
  }, 1500);
  setTimeout(() => {
    arriving = false;
    if (el?.isConnected && !document.body.classList.contains('dlg-open')) hooks.openDialog?.('mjHi1');
  }, 3500);
}

const route = () => location.hash.replace('#/', '') || 'home';
function helloLine(s) {
  const h = new Date().getHours();
  if (mjAsleep(s)) return rnd(['zZz … (Hanna? … 💛 … zZz)', '*schnarcht leise* … zZz', '… mmh … Hanna ist da … zZz 😴']);
  if (h >= 13 && h < 15) return rnd([`Guten Morgen, ${HN}! ☀️ … also, mein Morgen.`, `Da bist du ja! Ich bin auch grad erst aufgestanden. 😴☀️`]);
  if (h >= 21 || h < 4) return rnd([`Na, ${HN}? Noch wach? 🌙`, `Hey ${HN}! Gemütlicher Abend? 🛋️`]);
  return rnd([`Hey ${HN}! 👋 Schön, dass du da bist.`, `${HN}!! 💛 Ich hab dich vermisst.`, `Da bist du ja! Was machen wir heute? 😄`]);
}

// Ereignisse aus der App (z. B. Punkte bekommen)
export function mjEvent(type, data) {
  const s = loadState();
  if (!el || !mjActive(s) || !el.isConnected) return;
  if (type === 'level' || type === 'goal') {
    if (mjAsleep(s)) return mjSay(type === 'level' ? `zZz … Level ${data} … ich hab’s gehört … 🥹 zZz` : 'zZz … Tagesziel … stolz … zZz 💛', 3600);
    temp = { pose: POSES[base?.pose]?.kind === 'lie' ? 'lie-laugh' : 'sit-cheer', until: Date.now() + 9000 };
    show();
    pop();
    for (let i = 0; i < 6; i++) setTimeout(heart, i * 180);
    return mjSay(
      type === 'level'
        ? rnd([`LEVEL ${data}!!! 🎉 ${HN}, du bist unglaublich!`, `Level ${data}! Ich bin so stolz auf dich! 🥹🎉`])
        : rnd(['Tagesziel geschafft!! 🏆 Ich wusste es!', `Tagesziel! Komm her, High Five! ✋ … okay, Mini-High-Five.`]),
      5600,
    );
  }
  if (type === 'points') {
    if (mjAsleep(s)) return mjSay(`zZz … (+${data} … gut gemacht … ) zZz`, 3200);
    const lie = POSES[base?.pose]?.kind === 'lie';
    temp = { pose: lie ? 'lie-laugh' : rnd(['sit-cheer', 'sit-laugh', 'sit-wow']), until: Date.now() + 6000 };
    show();
    mjSay(rnd(POINT_LINES)(data));
  }
}
// Pose kurz wechseln (z. B. bei der Umarmung im Dialog)
export function mjTempPose(pose, ms = 15000) {
  if (!POSES[pose]) return;
  temp = { pose, until: Date.now() + ms };
  show();
}

// ---------------------------------------------------------------- In Koras Gesprächen
let lastInterject = 0;
const INTERJECT = {
  joke: ['Oh nein, ein Witz. Ich halt mich fest. 😅', 'Ich weiß es! … nee, doch nicht. 🤔', 'Hanna, du musst gleich lachen. Ist Pflicht.'],
  jokeA: ['😂😂 Den kannte ich noch nicht!', 'Kora, der war so schlecht, dass er schon wieder gut ist.', '*lacht zu laut* … sorry. 😅', 'Ich lach nur aus Höflichkeit. … okay, nein, der war gut. 😂'],
  jokeGroan: ['Ich fand ihn gut, Kora. 🥲', 'Puh … das war knapp an einem guten Witz vorbei. 😅'],
  riddle: ['Ich weiß die Lösung! … sag ich aber nicht. 🤐', 'Tipp: Es ist nicht „Erdbeere“. Glaub ich.', 'Lass dir Zeit. Ich bin auch noch am Überlegen. 🤔'],
  riddleA: ['Wusste ich! … ehrlich. 😏', 'Ahhh, klar! Logisch. Total logisch. 🤯'],
  fact: ['Wusste ich! … nein, wusste ich nicht. 🦘', 'Quokkas sind echt verrückt. Fast so verrückt wie wir.'],
  checkin: [`Erzähl ruhig, ${HN}. Ich hör auch zu. 💛`, 'Egal was ist – wir kriegen das hin. 🫂'],
  mood: ['Ich bin auch da, falls was ist. 💛', 'Komm her. 🫂'],
  hug: ['Gruppenkuscheln! 🤗', 'Ich will auch! 🥺'],
  motivate: [`Genau! HANNA! HANNA! 📣`, 'Du schaffst das. Ich weiß es einfach.'],
  idea: ['Ich hätte auch eine Idee: Snacks. 🍿', 'Gute Idee, Kora. Ich mach mit! 💪'],
  qotd: ['Ich bin gespannt auf deine Antwort! 👀', 'Ich weiß schon, was ich antworten würde. 😏'],
  relay: ['Schreib mir doch auch mal was! Ich wohn ja quasi hier. 😄'],
  chat: ['Ooh, erzähl weiter, Kora!', 'Das hat sie mir auch schon erzählt. Zweimal. 😅', 'Kora redet gern. Ich hör gern zu. Passt. 😌'],
  menu: ['Kora, du bist heute aber gesprächig. 😄', 'Ich bin übrigens auch noch da! 👋'],
  bye: [`Tschüss! … ich bleib aber hier, ${HN}. 😌`],
  resAsk: ['Mein Vorsatz: dich jeden Tag zum Lachen bringen. Hab ich schon aufgeschrieben. 😌', 'Schreib „Jesse öfter knuddeln“. Nur so als Idee. 🤗'],
  resYay: [`${HN}!! 🎉 Ich wusste es!`, 'Ich hab Gänsehaut. Hab ich überhaupt Haut? Egal! 🥹'],
  resCheck: ['Ich hab meine übrigens alle geschafft. … okay, ich hatte nur einen. 😏'],
};
const BY_MOOD = {
  love: ['Hach. 🥹', 'Das war jetzt süß.'],
  cheer: ['Yay! 🎉', 'Wuhuu!'],
  starry: ['Wooow ✨', 'Krass!'],
  sad: ['Ohh … 🫂', 'Na komm, alles wird gut.'],
  question: ['Gute Frage eigentlich. 🤔', 'Hmm …'],
  wink: ['😏', 'Ich hab das gesehen, Kora.'],
  sleepy: ['*gähn* … steckt an. 😴'],
};
const FACE_FOR = { love: 'love', cheer: 'happy', starry: 'starry', sad: 'teary', question: 'think', wink: 'smug', sleepy: 'yawn' };

export function mjInterject(id, text, mood, state) {
  if (!mjActive(state)) return null;
  const now = Date.now();
  // Geheimnis verraten?! 😳
  if (id === 'hannaJesse') return { face: 'shy', text: 'Kora!! Das war geheim! 😳 … also … ja. Stimmt aber.' };
  if (mjAsleep(state)) {
    if (now - lastInterject < 20000 || Math.random() > 0.12) return null;
    lastInterject = now;
    return { face: 'calm', text: rnd(['(murmelt im Schlaf: „…Kora, nicht so laut…“) 😴', '(schnarcht leise) zZz', '(murmelt: „…noch 5 Minuten…“)']) };
  }
  if (/Jesse/.test(text) && now - lastInterject > 15000 && Math.random() < 0.7) {
    lastInterject = now;
    return { face: rnd(['surprised', 'wink', 'smug']), text: rnd(['Hat da jemand meinen Namen gesagt? 👀', 'Ich bin übrigens hier. 👋', 'Stimmt alles. 😌']) };
  }
  if (now - lastInterject < 9000 || Math.random() > 0.3) return null;
  const key = INTERJECT[id] ? id : Object.keys(INTERJECT).find((k) => String(id).toLowerCase().startsWith(k.toLowerCase()));
  const pool = (key && INTERJECT[key]) || BY_MOOD[mood];
  if (!pool) return null;
  lastInterject = now;
  const FACE_ID = { jokeA: 'laugh-cry', joke: 'nervous', jokeGroan: 'awkward', riddle: 'think', riddleA: 'idea', hug: 'love', mood: 'love', checkin: 'calm', motivate: 'shout', fact: 'surprised' };
  return { face: FACE_ID[key] || FACE_FOR[mood] || 'smile', text: rnd(pool) };
}
export const mjInterjectHtml = (x) => `
  <div class="dlg-mj-say">
    <img src="${faceSrc(x.face)}" alt="" />
    <p><strong>Jesse</strong>${esc(x.text)}</p>
  </div>`;
export const mjDialogHead = (face) => `
  <div class="dlg-mj"><img src="${faceSrc(face || 'smile')}" alt="" draggable="false" /></div>
  <span class="kora-name mj-name">Jesse</span>`;

// ---------------------------------------------------------------- Seine eigenen Gespräche
let reply = { face: 'smile', text: '' };
const say = (face, text, next = 'mjReply') => () => {
  reply = { face, text };
  return next;
};
let tellIdx = -1, askIdx = -1;
const nextIdx = (len, last) => {
  let i = Math.floor(Math.random() * len);
  if (len > 1 && i === last) i = (i + 1) % len;
  return i;
};

const TELL = [
  { face: 'smug', text: 'Weißt du, was das Verrückteste ist? Der große Jesse hat mich programmiert. Ich bin also quasi ein Selbstporträt. In klein. Mit besseren Haaren.' },
  { face: 'meh', text: 'Kora hat mir erzählt, dass Quokkas manchmal stundenlang einfach nur rumsitzen. Ich hab’s ausprobiert. Ich bin jetzt offiziell ein Quokka.' },
  { face: 'sigh', text: 'Ich wollte heute Gitarre üben. Aber meine Finger sind drei Pixel breit. Das wird ein langer Weg. 🎸' },
  { face: 'wink', text: 'Geheimnis: Ich hab mal Koras Erdbeeren gezählt. 47. Und dann waren’s 46. Ich sag nicht, wer’s war. 🍓' },
  { face: 'happy', text: `Ich hab dir ein Lied geschrieben. Es heißt „${HN}“. Der Text geht so: „${HN}, ${HN}, ${HN}aaa.“ Ich arbeite noch an Strophe 2. 🎶` },
  { face: 'shy', text: 'Manchmal guck ich einfach zu, wie du Quests abhakst. Das ist wie Fernsehen. Nur besser.' },
  { face: 'think', text: 'Wenn ich groß bin, will ich … ach so. Ich bin ja schon groß. Also, der andere. Kompliziert. 🤔' },
  { face: 'proud', text: 'Weißt du, was ich an dir mag? Alles. Nächste Frage. 😌' },
  { face: 'happy', text: 'Ich hab einen Plan für unser nächstes Date: Picknick. Decke, Snacks, du. Ich bring … mich. Ich pass in jede Tasche. 🧺' },
  { face: 'awkward', text: 'Ich hab versucht, mit Kora ein TikTok zu drehen. Sie hat die ganze Zeit in die falsche Kamera gelächelt. 🎬' },
  { face: 'cat', text: 'Fun Fact: Ich schlafe von 4 bis 13 Uhr. Das ist kein Faulsein, das ist ein Lebensstil. 😴' },
  { face: 'idea', text: 'Ich hab eine Idee: Du machst heute eine Quest, und ich jubel so laut, dass Kora sich erschreckt. Deal? 📣' },
  { face: 'love', text: 'Ich wohn jetzt hier in deiner App. Miete zahl ich in Umarmungen. 🤗' },
  { face: 'surprised', text: 'Hast du gewusst, dass ich jede Pose in dieser App selbst aussuche? Gerade hab ich mich für „sehr gut aussehend“ entschieden.' },
];
const TELL_GARF = { face: 'meh', text: 'Garfungle hat geschrieben. Er sagt, er gießt die Erdbeeren jeden Tag. Ich glaub ihm kein Wort. 🐱' };

const ASK = [
  {
    face: 'think', text: 'Was war heute das Schönste bisher?',
    opts: [
      { label: 'Dich zu sehen 😏', next: say('shy', '… okay. Gewonnen. 😳') },
      { label: 'Essen 🍝', next: say('laugh', 'Ehrliche Antwort. Respekt. 😂') },
      { label: 'Noch nichts 😕', next: say('love', 'Dann ändern wir das. Mach eine kleine Quest – ich feuer dich an! 📣💛') },
    ],
  },
  {
    face: 'smile', text: 'Wichtige Frage: Pizza oder Pasta?',
    opts: [
      { label: 'Pizza 🍕', next: say('proud', 'Richtige Antwort. Ich wusste, warum ich dich mag. 🍕') },
      { label: 'Pasta 🍝', next: say('annoyed', '… ich tu so, als hätte ich das nicht gehört. 😤') },
      { label: 'Beides!', next: say('surprised', 'Das ist eigentlich nicht erlaubt. Aber für dich: okay. 😌') },
    ],
  },
  {
    face: 'think', text: 'Wenn du ein Tier wärst – welches?',
    opts: [
      { label: 'Quokka 🦘', next: say('laugh', 'Kora wird ausrasten vor Freude. 😂') },
      { label: 'Katze 🐱', next: say('cat', 'Passt. Du bist manchmal auch so ein kleiner Stinker. :3') },
      { label: 'Faultier 🦥', next: say('yawn', 'Ich auch! Von 4 bis 13 Uhr. Wir sind ein Team. 😴') },
    ],
  },
  {
    face: 'smug', text: 'Wie viel hast du heute schon getrunken? 💧',
    opts: [
      { label: 'Genug! 💧', next: say('proud', 'Sehr gut. Ich hab nichts anderes erwartet. 😌') },
      { label: 'Äh …', next: say('annoyed', 'Geh. Jetzt. Wasser. Ich warte. 💧') },
    ],
  },
  {
    face: 'smile', text: 'Kuscheldecke oder Spaziergang?',
    opts: [
      { label: 'Kuscheldecke 🛋️', next: say('happy', 'Ich hol die mit den Sternen! ⭐') },
      { label: 'Spaziergang 🌳', next: say('starry', 'Ooh ja! Nimm mich mit. Ich pass in deine Jackentasche.') },
    ],
  },
  {
    face: 'think', text: 'Was soll ich heute noch machen?',
    opts: [
      { label: 'Gitarre üben 🎸', next: say('happy', '*klimper* … *klimper* … Applaus bitte. 👏') },
      { label: 'Mich anfeuern 📣', next: say('laugh', `${HN.toUpperCase()}! ${HN.toUpperCase()}! ${HN.toUpperCase()}! 📣`) },
      { label: 'Schlafen 😴', next: say('yawn', 'Ich schlaf von 4 bis 13 Uhr. Ich bin Profi. Aber gut, ein Nickerchen geht immer.') },
    ],
  },
  {
    face: 'shy', text: 'Hab ich dir heute schon gesagt, dass du toll bist?',
    opts: [
      { label: 'Nein! 😤', next: say('love', 'Dann jetzt: Du bist toll. Und wunderschön. Und ein kleiner Stinker. 💛') },
      { label: 'Ja, aber sag’s nochmal 🥹', next: say('love', 'Du. Bist. Toll. 💛 (Ich kann das den ganzen Tag.)') },
    ],
  },
];

let rps = { w: 0, l: 0, d: 0 };
const RPS = [
  { id: 'schere', icon: '✌️' },
  { id: 'stein', icon: '✊' },
  { id: 'papier', icon: '✋' },
];
function playRps(you) {
  return () => {
    const me = rnd(RPS);
    if (Math.random() < 0.08) {
      reply = { face: 'smug', text: `Du: ${you.icon} · Ich: ⛲ Brunnen! Brunnen schlägt alles. Ich gewinne. 😏 … okay, okay, das gilt nicht.` };
      return 'mjRpsRes';
    }
    const win = (a, b) => (a.id === 'schere' && b.id === 'papier') || (a.id === 'stein' && b.id === 'schere') || (a.id === 'papier' && b.id === 'stein');
    let face, line;
    if (you.id === me.id) {
      rps.d++;
      face = 'surprised';
      line = rnd(['Unentschieden! Wir denken gleich. 😳', 'Gleichstand! Seelenverwandt. 💛']);
    } else if (win(you, me)) {
      rps.w++;
      face = rnd(['pout', 'grr', 'teary']);
      line = rnd(['Neeein! Du hast gewonnen. 😤', 'Okay, du bist gut. Zu gut. 😢', 'Revanche. Sofort. 😤']);
    } else {
      rps.l++;
      face = 'laugh';
      line = rnd(['HA! Gewonnen! 😂', 'Ich bin der Schere-Stein-Papier-König! 👑', 'Tja. Talent. 😌']);
    }
    reply = { face, text: `Du: ${you.icon} · Ich: ${me.icon} – ${line}<br /><small>Stand: du ${rps.w} · ich ${rps.l} · gleich ${rps.d}</small>` };
    return 'mjRpsRes';
  };
}

function greeting(state) {
  const pts = todayPoints(state);
  const h = new Date().getHours();
  if (Date.now() < wokeUntil) return { face: 'yawn', text: `*gääähn* … du hast mich geweckt, ${HN}. Es ist ${clock()}. Ich schlaf eigentlich bis 13 Uhr … Was gibt’s? 😴` };
  if (pts >= (state.dailyGoal || 100) && Math.random() < 0.5) return { face: 'proud', text: `Du hast dein Tagesziel schon geschafft?! Ich bin so stolz auf dich, ${HN}! 🥹` };
  if (h >= 13 && h < 14) return { face: 'happy', text: `Guten Morgen, ${HN}! ☀️ … ja, 13 Uhr ist Morgen. Für mich schon.` };
  if (h >= 0 && h < 4) return { face: 'surprised', text: `${HN} … es ist mitten in der Nacht! 👀 Warum bist du noch wach? … ich frag für mich.` };
  if (pts === 0 && h >= 16) return { face: 'smug', text: 'Heute noch keine Quest? Ich sag’s keinem. Außer Kora. Die weiß eh alles. 😏' };
  if (h >= 21) return { face: 'calm', text: `Na, ${HN}? Gemütlicher Abend? 🌙` };
  if (h >= 17) return { face: 'smile', text: `Hey ${HN}! Feierabend? 🛋️ Was machen wir?` };
  return rnd([
    { face: 'smile', text: `Hey ${HN}! 👋 Was gibt’s?` },
    { face: 'happy', text: `Da bist du ja! 💛 Ich hab schon auf dich gewartet.` },
    { face: 'wink', text: `Na, ${HN}? Lust auf ein bisschen Quatsch? 😏` },
  ]);
}

export const MJ_DIALOGS = {
  // 🎬 Vorstellung: Kora beichtet …
  mjReveal1: {
    mood: 'sad',
    text: `${HN} … ich muss dir was beichten. 😣 Ich hab einen Fehler gemacht. Einen ziemlich großen sogar.`,
    options: [
      { label: 'Oh oh … was ist passiert? 😳', next: 'mjReveal2' },
      { label: 'Kora?! 👀', next: 'mjReveal2' },
    ],
  },
  mjReveal2: {
    mood: 'question',
    text: 'Jesse hat mich in letzter Zeit gaaanz viel über mich ausgefragt. Was ich so alles habe, wo ich meine Sachen aufbewahre, wie die funktionieren … Und ich hab ihm einfach alles erzählt. Ich hab überhaupt nicht hinterfragt, warum er das wissen will. 🙈',
    options: [{ label: 'Kora … 😅', next: 'mjReveal3' }],
  },
  mjReveal3: {
    mood: 'surprised',
    text: `Und weil du ihn immer sooo doll vermisst … hat er meinen Schrumpfstrahler geklaut! ⚡ Es tut mir so, so leid, ${HN}! Ich hätte es merken müssen!`,
    options: [{ label: 'Deinen WAS?! 😳', next: 'mjReveal4' }],
  },
  mjReveal4: {
    mood: 'sad',
    text: 'Meinen Schrumpfstrahler. Damit macht man Sachen gaaanz klein. Und ich glaube … ich glaube, er hat ihn an sich selbst ausprobiert. … Moment. Hörst du das auch? 👂',
    options: [{ label: '… was ist das?! 👀', set: (s) => { s.mjMet = true; s.mjSimReveal = undefined; }, action: 'mjArrive' }],
  },
  // … und dann ist er da
  mjHi1: {
    who: 'jesse',
    face: 'happy',
    text: `Hallo ${HN}!! 👋 Ich bin’s! Jesse! … nur ein bisschen kleiner als sonst. 😅`,
    options: [
      { label: 'JESSE?!? 😱', next: 'mjHi2' },
      { label: 'Was hast du gemacht?! 🙈', next: 'mjHi2' },
    ],
  },
  mjHi2: {
    who: 'jesse',
    face: 'love',
    text: 'Ich hab dich ganz, ganz dolle lieb. 💛 Und weil du mich immer so vermisst, dachte ich mir: Dann zieh ich einfach bei dir ein. Ich chill jetzt hier. 😌',
    options: [{ label: 'Hier? In der App?! 😳', next: 'mjHi3' }],
  },
  mjHi3: {
    who: 'jesse',
    face: 'shy',
    text: 'Jap! Hier drin ist es echt gemütlich. Vielleicht war das mit dem Schrumpfstrahler ein Fehler … aber es war’s wert. Weil ich jetzt immer bei meinem Bebi bin. 🥹💛',
    options: [
      { label: '🥹💛', next: 'mjHi4' },
      { label: 'Du kleiner Stinker 😤💛', next: 'mjHi4' },
    ],
  },
  mjHi4: {
    who: 'jesse',
    face: 'wink',
    text: 'Tipp mich an, wenn du reden willst. Und wenn du mich gedrückt hältst … wird gestreichelt. 😌 Ich sitz mal hier, mal da – such mich einfach.',
    options: [{ label: 'Willkommen, Mini-Jesse! 💛', close: true }],
  },
  mj: {
    who: 'jesse',
    prepare: (state, ctx) => {
      ctx.g = greeting(state);
    },
    face: (state, ctx) => ctx.g.face,
    text: (state, ctx) => ctx.g.text,
    options: (state) => {
      const h = new Date().getHours();
      const late = h >= 22 || h < 4;
      return [
        { label: '💬 Wie geht’s dir?', next: 'mjHow' },
        { label: '🗨️ Erzähl mir was', next: 'mjTell' },
        { label: '❓ Frag du mich was', next: 'mjAsk' },
        { label: '✊ Schere, Stein, Papier', next: 'mjRps' },
        { label: '🤗 Umarmung!', next: 'mjHug' },
        ...(h >= 17 || h < 4 ? [{ label: '🎧 Sing mir was vor', next: 'mjSong' }] : []),
        ...(late ? [{ label: '😴 Wir sollten schlafen …', next: 'mjBed' }] : []),
        { label: '👋 Bis später!', next: 'mjBye' },
      ];
    },
  },
  mjHow: {
    who: 'jesse',
    prepare: (state, ctx) => {
      ctx.a = rnd([
        { face: 'happy', text: 'Gut! Ich hab heute schon stundenlang auf dieser Leiste gesessen. Sehr bequem. 10 von 10.' },
        { face: 'sigh', text: 'Ehrlich? Ein bisschen müde. Kora hat mir die ganze Zeit Quokka-Fakten erzählt. 🦘' },
        { face: 'shy', text: 'Besser, seit du da bist. 😳 … das war jetzt kitschig, oder?' },
        { face: 'awkward', text: 'Ich hab Hunger. Habt ihr hier irgendwo Erdbeeren? … Kora guckt mich böse an. 🍓' },
      ]);
    },
    face: (s, ctx) => ctx.a.face,
    text: (s, ctx) => `${ctx.a.text} Und dir?`,
    options: [
      { label: 'Super! ☀️', next: say('starry', 'Das freut mich voll! 🥹 Dann lass uns heute was Cooles machen.') },
      { label: 'Geht so 😕', next: 'mjMeh' },
      { label: 'Müde 😴', next: say('yawn', 'Same. Lass uns zusammen müde sein. *gähn* 😴') },
    ],
  },
  mjMeh: {
    who: 'jesse',
    face: 'love',
    text: 'Komm her. 🫂 Willst du drüber reden? Oder soll ich dich einfach ein bisschen ablenken?',
    options: [
      { label: 'Lenk mich ab 🙏', next: 'mjTell' },
      { label: 'Erzähl ich dir später 💛', next: say('calm', 'Okay. Ich bin da. Immer. Na ja … außer von 4 bis 13 Uhr. Aber dann im Traum. 💛') },
    ],
  },
  mjTell: {
    who: 'jesse',
    prepare: (state, ctx) => {
      const list = state.spaceStory?.l3 ? [...TELL, TELL_GARF] : TELL;
      tellIdx = nextIdx(list.length, tellIdx);
      ctx.t = list[tellIdx];
    },
    face: (s, ctx) => ctx.t.face,
    text: (s, ctx) => ctx.t.text,
    options: [
      { label: '😂', next: 'mj' },
      { label: 'Erzähl noch was!', next: 'mjTell' },
      { label: 'Awww 🥹', next: say('happy', 'Hehe. 😌') },
    ],
  },
  mjAsk: {
    who: 'jesse',
    prepare: (state, ctx) => {
      askIdx = nextIdx(ASK.length, askIdx);
      ctx.q = ASK[askIdx];
    },
    face: (s, ctx) => ctx.q.face,
    text: (s, ctx) => ctx.q.text,
    options: (s, ctx) => ctx.q.opts,
  },
  mjReply: {
    who: 'jesse',
    face: () => reply.face,
    text: () => reply.text,
    options: [
      { label: 'Noch was! 💬', next: 'mj' },
      { label: 'Bis später 👋', next: 'mjBye' },
    ],
  },
  mjRps: {
    who: 'jesse',
    face: 'smug',
    text: 'Okay! Auf drei: Schere … Stein … Papier … 🤜',
    options: RPS.map((r) => ({ label: `${r.icon} ${r.id[0].toUpperCase()}${r.id.slice(1)}`, next: playRps(r) })),
  },
  mjRpsRes: {
    who: 'jesse',
    face: () => reply.face,
    text: () => reply.text,
    options: [
      { label: 'Nochmal! 🔁', next: 'mjRps' },
      { label: 'Genug 😄', next: 'mj' },
    ],
  },
  mjHug: {
    who: 'jesse',
    prepare: () => mjTempPose('star', 20000),
    face: 'love',
    text: 'Komm her! 🤗 … okay, ich bin ungefähr so groß wie dein Daumen. Also eher eine Daumen-Umarmung. Aber mit ganz viel Liebe. 💛',
    options: [
      { label: '🥹', close: true },
      { label: 'Nochmal!', next: say('love', 'Doppel-Umarmung! 🤗🤗 Das ist das Maximum. Mehr erlaubt mein Code nicht. … ich frag mal den großen Jesse.') },
    ],
  },
  mjSong: {
    who: 'jesse',
    prepare: () => mjTempPose('music', 45000),
    face: 'calm',
    text: `*setzt Kopfhörer auf* 🎧 … 🎶 ${HN}, du bist die Beste, besser als … als … jede Weste? 🎶 … Der Reim ist noch in Arbeit.`,
    options: [
      { label: 'Bravo! 👏', next: say('proud', 'Danke, danke. Autogramme gibt’s später. 😌') },
      { label: 'Bitte aufhören 🙉', next: say('teary', 'Wow. Okay. Ich geh dann mal weinen. 😢 … nur Spaß. 😄') },
    ],
  },
  mjBed: {
    who: 'jesse',
    face: 'yawn',
    text: 'Du zuerst. … Nein, du. … Okay, zusammen: 3 … 2 … 1 … 😴',
    options: [{ label: 'Gute Nacht 💛', close: true }],
  },
  mjBye: {
    who: 'jesse',
    face: () => rnd(['happy', 'wink', 'cat']),
    text: () => rnd(['Bis später! Ich bleib hier sitzen. 😌', `Tschüss, ${HN}! 💛`, 'Ich warte hier. Wie immer. 😌']),
    options: [{ label: '👋', close: true }],
  },
};

// ---------------------------------------------------------------- 🛠️ Simulation (nur Jesse)
export function mjSimButton(state) {
  if (!mjSimAllowed(state)) return '';
  return `<button class="set-btn is-quiet garf-sim-btn${state.simHanna ? ' is-on' : ''}" data-action="mj-sim">🧑 Hanna simulieren${state.simHanna ? ': AN' : ''}</button>`;
}
export function mjSimPanel(state) {
  if (!mjSimAllowed(state) || !state.simHanna) return '';
  const t = state.mjTime || 'echt';
  const at = state.mjAt || '';
  const chip = (action, v, cur, label) => `<button class="mj-chip${cur === v ? ' is-on' : ''}" data-action="${action}" data-v="${v}">${label}</button>`;
  return `
    <details class="mj-sim" ${state.mjSimOpen ? 'open' : ''}>
      <summary data-action="mj-sim-open">🛠️ Mini-Jesse testen</summary>
      <p class="mj-sim-note">So sieht Hanna ihn. Nur du siehst das – nichts wird hochgeladen.</p>
      <strong>Uhrzeit</strong>
      <div class="mj-chips">
        ${chip('mj-time', 'echt', t, `🕐 Echt (${mjAsleep({}) ? 'schläft' : 'wach'})`)}
        ${chip('mj-time', 'wach', t, '☀️ Wach')}
        ${chip('mj-time', 'schlaf', t, '😴 Schläft')}
      </div>
      <strong>Ort</strong>
      <div class="mj-chips">
        ${chip('mj-at', '', at, '🎲 Zufall')}
        ${chip('mj-at', 'bar', at, '⬇️ Leiste')}
        ${chip('mj-at', 'kora', at, '🦘 Bei Kora')}
        ${chip('mj-at', 'card', at, '🃏 Karte')}
      </div>
      <strong>Pose</strong>
      <div class="mj-poses">
        <button class="mj-pose${state.mjPose ? '' : ' is-on'}" data-action="mj-pose" data-v=""><span>🎲</span><small>Auto</small></button>
        ${Object.entries(POSES)
          .map(([id, p]) => `<button class="mj-pose${state.mjPose === id ? ' is-on' : ''}" data-action="mj-pose" data-v="${id}"><img src="${bodySrc(id)}" alt="" loading="lazy" /><small>${esc(p.label)}</small></button>`)
          .join('')}
      </div>
      <div class="mj-chips">
        <button class="mj-chip" data-action="mj-say">💬 Etwas sagen</button>
        <button class="mj-chip" data-action="mj-talk">🗨️ Mit ihm reden</button>
        <button class="mj-chip" data-action="mj-cheer">🎉 Jubeln testen</button>
        <button class="mj-chip" data-action="mj-new">🔀 Neue Pose</button>
        <button class="mj-chip" data-action="mj-replay">🎬 Vorstellung nochmal</button>
      </div>
    </details>`;
}

// Klicks aus dem Test-Panel
export function mjAction(btn, { render, openDialog }) {
  const a = btn.dataset.action;
  const s = loadState();
  if (a === 'mj-sim') {
    s.simHanna = !s.simHanna;
    s.mjSimReveal = undefined; // an/aus → er ist sofort da
    s.mjSimOpen = s.simHanna;
    saveState(s);
    base = null;
    render();
    return true;
  }
  if (a === 'mj-sim-open') {
    s.mjSimOpen = !btn.closest('details')?.open;
    saveState(s);
    return false; // <details> soll normal auf-/zuklappen
  }
  if (a === 'mj-time') {
    s.mjTime = btn.dataset.v === 'echt' ? undefined : btn.dataset.v;
    s.mjPose = undefined; // damit man sieht, wie er sich zu der Uhrzeit verhält
    temp = null;
    wokeUntil = 0;
    saveState(s);
    lastSleep = mjAsleep(s);
    newBase();
    render();
    return true;
  }
  if (a === 'mj-at') {
    s.mjAt = btn.dataset.v || undefined;
    saveState(s);
    // Kora sitzt nur auf der Startseite, Karten gibt’s sicher bei den Quests → direkt hinspringen
    const go = s.mjAt === 'kora' ? '#/' : s.mjAt === 'card' ? '#/quests' : null;
    if (go && location.hash !== go && !(go === '#/' && location.hash === '')) {
      location.hash = go;
      window.scrollTo(0, 0);
      return true;
    }
    newBase();
    render();
    return true;
  }
  if (a === 'mj-pose') {
    s.mjPose = btn.dataset.v || undefined;
    saveState(s);
    temp = null;
    newBase();
    render();
    return true;
  }
  if (a === 'mj-say') {
    idleChat();
    return true;
  }
  if (a === 'mj-talk') {
    openDialog('mj');
    return true;
  }
  if (a === 'mj-cheer') {
    mjEvent('points', 25);
    return true;
  }
  if (a === 'mj-replay') {
    if (isSim(s)) s.mjSimReveal = true;
    else s.mjMet = undefined;
    saveState(s);
    revealAt = 0;
    base = null;
    temp = null;
    if (location.hash.replace('#/', '')) location.hash = '#/';
    window.scrollTo(0, 0);
    render();
    return true;
  }
  if (a === 'mj-new') {
    newBase();
    return true;
  }
  return false;
}
