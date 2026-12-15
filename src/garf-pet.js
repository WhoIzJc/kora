// 🐱 Garfungle als Haustier – nach Ulis Geschichts-Ende wohnt er bei Uli.
// Bei sich selbst: liegt auf der Tab-Leiste, schläft meistens, wacht mal auf,
// schnurrt beim Streicheln und sagt manchmal was.
// In Ulis Profil (für die anderen): schläft immer, schnurrt beim Streicheln, redet nicht.
import { loadState } from './store.js';
import { toastLift, onToastChange } from './util.js';

const BASE = import.meta.env.BASE_URL;
const pic = (p) => `${BASE}space/garf-pet-${p}.webp`;
const POSES = ['sleep', 'sleep-happy', 'lie-awake', 'sit-bored', 'sit-look', 'sit-happy'];

// Hat diese Person Garfungle bei sich wohnen?
export const hasGarf = (state) => !!state?.garfPet;
// In einem fremden Profil zeigen? Nur bei Uli.
export const showGarfInProfile = (m, state) =>
  (!!m?.garf && String(m?.name || '').trim().toLowerCase() === 'uli') || (!!m?.me && simUli(state));
// 🛠️ Test (nur Jesse): das eigene Profil so zeigen, wie die anderen später Ulis Profil sehen – nur lokal
export const simAllowed = (state) => String(state?.name || '').trim().toLowerCase() === 'jesse';
export const simUli = (state) => simAllowed(state) && !!state?.simUli;
export function simUliButton(state) {
  if (!simAllowed(state)) return '';
  return `<button class="set-btn is-quiet garf-sim-btn${state.simUli ? ' is-on' : ''}" data-action="sim-uli">🐱 Uli simulieren${state.simUli ? ': AN' : ''}</button>`;
}

const LINES = [
  'Prrr … hab heute schon die Erdbeeren gegossen. Glaub ich.',
  '{name} … noch fünf Minuten. Dann steh ich auf. Vielleicht.',
  'Kora hat mir verziehen. Sie hat mir sogar zugewunken. Mit nur einer Pfote, aber trotzdem.',
  'Mehr streicheln. Bitte. Das ist ein Befehl. 😺',
  'Schön, dass ich bei dir bleiben darf, {name}. 💛',
  'Ich bin immer noch GARFUNGLE DER ZERSTÖRER. Nur … gemütlicher.',
  'Die Erdbeer-Beete wachsen super. Ich hab nur EINE probiert. Oder drei.',
  'Weißt du noch, früher? Da lag ich immer auf deinem Bett. Hier ist es auch schön.',
];

// ---------- Schnurren (selbst erzeugt, keine Datei nötig)
let actx = null, purrBuf = null, purrSrc = null, purrGain = null;
function purrBuffer(ctx) {
  const sr = ctx.sampleRate, len = Math.floor(sr * 1.8);
  const buf = ctx.createBuffer(1, len, sr);
  const d = buf.getChannelData(0);
  let lp = 0, lp2 = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    lp += 0.09 * (Math.random() * 2 - 1 - lp); // weiches Rauschen
    lp2 += 0.2 * (lp - lp2);
    const pulse = Math.pow(Math.max(0, Math.sin(Math.PI * 2 * 25 * t)), 3); // ~25× pro Sekunde „rrr“
    // zwei Atemzüge: ein (lauter) und aus (leiser), dazwischen kurze Pause
    const ph = (t % 0.9) / 0.9;
    const breath = ph < 0.5 ? Math.sin((ph / 0.5) * Math.PI) : ph < 0.92 ? 0.65 * Math.sin(((ph - 0.5) / 0.42) * Math.PI) : 0;
    d[i] = (lp2 * 6 + Math.sin(Math.PI * 2 * 50 * t) * 0.18) * pulse * breath;
  }
  return buf;
}
function purrStart() {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    purrBuf = purrBuf || purrBuffer(actx);
    if (purrSrc) return;
    purrGain = actx.createGain();
    purrGain.gain.setValueAtTime(0, actx.currentTime);
    purrGain.gain.linearRampToValueAtTime(0.55, actx.currentTime + 0.25);
    purrGain.connect(actx.destination);
    purrSrc = actx.createBufferSource();
    purrSrc.buffer = purrBuf;
    purrSrc.loop = true;
    purrSrc.connect(purrGain);
    purrSrc.start();
  } catch {
    /* kein Ton möglich – egal */
  }
}
function purrStop() {
  if (!purrSrc) return;
  const src = purrSrc, g = purrGain;
  purrSrc = null;
  try {
    g.gain.cancelScheduledValues(actx.currentTime);
    g.gain.setValueAtTime(g.gain.value, actx.currentTime);
    g.gain.linearRampToValueAtTime(0, actx.currentTime + 0.4);
    src.stop(actx.currentTime + 0.45);
  } catch {
    /* schon aus */
  }
}

// ---------- Ein Garfungle-Element (eigenes oder im Profil)
function makePet(cls, { awake }) {
  const box = document.createElement('div');
  box.className = `garf-pet ${cls}`;
  box.innerHTML = `
    ${POSES.map((p) => `<img src="${pic(p)}" alt="" data-pose="${p}" draggable="false" />`).join('')}
    <span class="garf-zzz" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></span>
    <span class="garf-bubble" hidden></span>`;
  box.setAttribute('role', 'button');
  box.setAttribute('aria-label', 'Garfungle streicheln');

  let base = 'sleep'; // Grundhaltung (schlafen / wach liegen / sitzen)
  let happy = false;
  let releaseT = null, bubbleT = null, pets = 0;
  const show = () => {
    const pose = happy ? (base.startsWith('sit') ? 'sit-happy' : 'sleep-happy') : base;
    box.querySelectorAll('img').forEach((im) => im.classList.toggle('is-on', im.dataset.pose === pose));
    box.classList.toggle('is-sleep', base === 'sleep');
    box.classList.toggle('is-sit', pose.startsWith('sit'));
    box.classList.toggle('is-happy', happy);
  };
  const say = (text) => {
    const b = box.querySelector('.garf-bubble');
    const name = (loadState().name || '').trim();
    b.textContent = text.replace(/\{name\}/g, name ? name[0].toUpperCase() + name.slice(1) : 'du');
    b.hidden = false;
    clearTimeout(bubbleT);
    bubbleT = setTimeout(() => (b.hidden = true), 4200);
  };
  const heart = () => {
    const h = document.createElement('span');
    h.className = 'garf-heart';
    h.textContent = Math.random() < 0.5 ? 'prrr' : Math.random() < 0.5 ? '💛' : '🧡';
    h.style.left = `${30 + Math.random() * 40}%`;
    box.appendChild(h);
    setTimeout(() => h.remove(), 1400);
  };

  let heartT = null;
  const down = (e) => {
    e.preventDefault();
    e.stopPropagation();
    clearTimeout(releaseT);
    happy = true;
    show();
    purrStart();
    heart();
    clearInterval(heartT);
    heartT = setInterval(heart, 650);
    pets++;
    if (awake) {
      // Uli selbst: wach → manchmal ein Satz; dreimal streicheln weckt ihn
      if (base !== 'sleep' && Math.random() < 0.45) say(LINES[Math.floor(Math.random() * LINES.length)]);
      if (base === 'sleep' && pets >= 3) {
        pets = 0;
        base = 'lie-awake';
        say('Hm? … ach, du bist’s, {name}. 💛');
        wakeT = setTimeout(sleep, 9000);
      }
    }
  };
  const up = () => {
    clearInterval(heartT);
    clearTimeout(releaseT);
    releaseT = setTimeout(() => {
      happy = false;
      show();
      purrStop();
    }, 1300);
  };
  box.addEventListener('pointerdown', down);
  box.addEventListener('pointerup', up);
  box.addEventListener('pointercancel', up);
  box.addEventListener('pointerleave', up);
  box.addEventListener('click', (e) => e.stopPropagation());
  box.addEventListener('contextmenu', (e) => e.preventDefault());

  // Tagesablauf: meistens schlafen, ab und zu aufwachen oder sich aufsetzen
  let wakeT = null, lifeT = null;
  const sleep = () => {
    base = 'sleep';
    pets = 0;
    show();
  };
  const life = () => {
    lifeT = setTimeout(() => {
      if (!box.isConnected) return;
      if (!happy && base === 'sleep') {
        const r = Math.random();
        if (r < 0.35) base = 'lie-awake';
        else if (r < 0.5) base = Math.random() < 0.5 ? 'sit-bored' : 'sit-look';
        show();
        clearTimeout(wakeT);
        if (base !== 'sleep') wakeT = setTimeout(sleep, 6000 + Math.random() * 6000);
      }
      life();
    }, 20000 + Math.random() * 35000);
  };
  if (awake) life();
  box.stop = () => {
    clearTimeout(lifeT);
    clearTimeout(wakeT);
    clearInterval(heartT);
    purrStop();
  };
  show();
  return box;
}

// ---------- Eigener Garfungle auf der Tab-Leiste
let homePet = null;
function place() {
  if (!homePet) return;
  const bar = document.querySelector('.tabbar');
  const r = bar?.getBoundingClientRect();
  if (!r || r.width < r.height) {
    if (homePet.parentElement !== document.body) document.body.appendChild(homePet);
    homePet.classList.remove('is-onbar');
    homePet.style.bottom = '12px';
    homePet.style.right = '12px';
    return;
  }
  // direkt in der Tab-Leiste verankert (Fensterhöhe ist auf dem iPhone unzuverlässig)
  if (homePet.parentElement !== bar) bar.appendChild(homePet);
  homePet.classList.add('is-onbar');
  homePet.style.bottom = `calc(100% - 7px + ${toastLift(bar)}px)`;
  homePet.style.right = '6px';
}
window.addEventListener('resize', place);

// Nach jedem render(): Garfungle bleibt dasselbe Element (läuft also einfach weiter)
export function mountGarf(state, { off = false } = {}) {
  const want = (hasGarf(state) || simUli(state)) && !off; // 🛠️ Uli-Simulation: auch auf der Leiste
  if (!want) {
    homePet?.stop();
    homePet?.remove();
    homePet = null;
    return;
  }
  onToastChange(place);
  if (!homePet) {
    homePet = makePet('garf-home', { awake: true });
    document.body.appendChild(homePet);
  }
  place();
}

// Im Profil der anderen: schlafend, streichelbar, nicht ansprechbar
export function profileGarfHtml() {
  return '<div class="garf-profile-slot" data-garf-profile></div>';
}
export function hydrateProfileGarf(root) {
  root.querySelectorAll('[data-garf-profile]').forEach((slot) => {
    if (slot.firstChild) return;
    slot.appendChild(makePet('garf-in-profile', { awake: false }));
  });
}
