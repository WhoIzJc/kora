// 🤫 Geheimnisse – kleine versteckte Überraschungen. Jedes gibt’s einmal, mit ein paar Tokens als Finderlohn.
// (Bewusst nirgends aufgelistet – nur die Anzahl verrät Kora.)
//   poke       – Kora im Gespräch 10× schnell antippen
//   spin       – den Punkte-Kreis 7× schnell antippen
//   groan      – 3× hintereinander bei Witzen „Oh Kora …“
//   wish       – um 11:11 oder 22:22 Kora öffnen und sich was wünschen
//   bday       – an Koras Geburtstag (17. Mai) gratulieren
//   potato     – die seltene Kartoffel-Frage im Menü (ca. jedes 12. Mal)
//   night      – zwischen 2 und 5 Uhr fragen, wie’s Kora geht
//   strawberry – am PC „erdbeere“ tippen · am Handy eine 🍓 antippen, wenn Kora eine sagt · am 27.2. über Koras Knopf
import { koraImg } from './kora.js';

export const SECRETS = ['poke', 'spin', 'groan', 'wish', 'bday', 'potato', 'night', 'strawberry'];
export const SECRET_REWARD = 20;

// true = neu gefunden (Tokens schon gutgeschrieben)
export function findSecret(state, id) {
  if (!SECRETS.includes(id)) return false;
  state.secrets = Array.isArray(state.secrets) ? state.secrets : [];
  if (state.secrets.includes(id)) return false;
  state.secrets.push(id);
  state.tokens = (state.tokens || 0) + SECRET_REWARD;
  return true;
}

export const secretToast = (state) =>
  `<strong>🤫 Geheimnis entdeckt!</strong> (${state.secrets.length}/${SECRETS.length}) +${SECRET_REWARD} 🪙${
    state.secrets.length === SECRETS.length ? '<br />Du hast ALLE gefunden. Ich bin sprachlos 🤯' : ''
  }`;

// ---------- Kora pieksen (im Gespräch aufs Bild tippen) ----------
const POKES = [
  { at: 1, mood: 'surprised', text: 'Huch! 😳' },
  { at: 2, mood: 'wink', text: 'Hihi, das kitzelt!' },
  { at: 4, mood: 'cheer', text: 'Hehehe – hör auf! 😆' },
  { at: 6, mood: 'question', text: 'Was wird das hier? 🤨' },
  { at: 8, mood: 'grumpy', text: 'Ich bin kein Knopf! 😤' },
  { at: 10, mood: 'grumpy', text: 'OKAY. Du hast gewonnen. Ich geb dir was, damit du aufhörst 😤🪙', secret: 'poke' },
  { at: 14, mood: 'sad', text: 'Immer noch?! Ich ruf gleich Pip 😭' },
  { at: 20, mood: 'stand', text: '… ich tu jetzt so, als wär ich ein Foto. 📸' },
];
let pokes = 0;
let lastPoke = 0;

// Gibt { mood, text, secret? } zurück, wenn Kora reagiert
export function poke() {
  const now = Date.now();
  pokes = now - lastPoke > 2500 ? 1 : pokes + 1;
  lastPoke = now;
  return POKES.find((p) => p.at === pokes) || null;
}
export const pokeHtml = (p) => koraImg(p.mood, 130);

// ---------- Kreis antippen ----------
let spins = 0;
let lastSpin = 0;
export function ringTap() {
  const now = Date.now();
  spins = now - lastSpin > 2000 ? 1 : spins + 1;
  lastSpin = now;
  if (spins >= 7) {
    spins = 0;
    return true;
  }
  return false;
}

// ---------- Erdbeer-Regen ----------
export function strawberryRain() {
  const layer = document.createElement('div');
  layer.className = 'rain-layer';
  layer.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 28; i++) {
    const s = document.createElement('span');
    s.textContent = i % 9 === 0 ? '🦘' : '🍓';
    s.style.left = `${Math.random() * 100}%`;
    s.style.animationDelay = `${Math.random() * 1.6}s`;
    s.style.animationDuration = `${2.2 + Math.random() * 1.8}s`;
    s.style.fontSize = `${18 + Math.random() * 20}px`;
    layer.appendChild(s);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 4600);
}

// Am PC: Wörter tippen (außerhalb von Eingabefeldern)
let typed = '';
export function typedWord(key) {
  if (key.length !== 1) return null;
  typed = (typed + key.toLowerCase()).slice(-12);
  if (typed.endsWith('erdbeere')) {
    typed = '';
    return 'strawberry';
  }
  return null;
}

// Jede 🍓 in Koras Text heimlich antippbar machen
export const berries = (html) => String(html).replace(/🍓/g, '<span class="berry">🍓</span>');
