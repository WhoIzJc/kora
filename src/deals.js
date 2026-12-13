// Koras heimliche Rabatte 🤫
// Alle zwei Tage sucht Kora für jede Person EIN Ding im Shop aus (Farbschema, Hintergrund oder Special),
// das sie noch nicht hat, und gibt 8–20 % Rabatt. Kapseln sind ausgenommen.
// Fester Zufall pro Person & Zeitraum → bleibt beim Neuladen gleich, wechselt aber regelmäßig.
import { THEMES } from './themes.js';
import { BACKGROUNDS, bgStatus } from './events.js';
import { esc } from './util.js';

const PCTS = [8, 10, 12, 12, 15, 15, 18, 20];
const PERIOD_DAYS = 2;

function rng(seed) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

const period = (now = new Date()) => Math.floor(new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() / (PERIOD_DAYS * 864e5));

// Alle Dinge, die es gerade zu kaufen gibt (egal ob schon gekauft – so bleibt die Auswahl stabil)
function candidates() {
  const themes = THEMES.filter((t) => t.price > 0).map((t) => ({ kind: 'theme', id: t.id, name: `${t.icon} ${t.name}`, base: t.price }));
  const bgs = BACKGROUNDS.filter((b) => bgStatus(b).open).map((b) => ({ kind: 'bg', id: b.id, name: `${b.icon} ${b.name}`, base: b.price }));
  return [...themes, ...bgs];
}
const owns = (state, c) => (c.kind === 'theme' ? state.themesOwned || [] : state.bgOwned || []).includes(c.id);

let cacheKey = '';
let cacheDeal = null;
export function currentDeal(state) {
  if (!state?.name) return null;
  const p = period();
  const key = `${p}|${state.name}|${(state.themesOwned || []).join()}|${(state.bgOwned || []).join()}|${state.dealUsed}`;
  if (key === cacheKey) return cacheDeal;
  const r = rng(`${p}|${state.name.trim().toLowerCase()}`);
  const list = candidates().sort((a, b) => (a.kind + a.id < b.kind + b.id ? -1 : 1));
  // Zufälliger Startpunkt, dann das erste Ding, das man noch nicht hat
  const start = Math.floor(r() * list.length);
  let pick = null;
  for (let i = 0; i < list.length && !pick; i++) {
    const c = list[(start + i) % list.length];
    if (!owns(state, c)) pick = c;
  }
  const pct = PCTS[Math.floor(r() * PCTS.length)];
  const boughtNow = state.dealUsed === p;
  cacheKey = key;
  cacheDeal = pick && !boughtNow ? { ...pick, pct, price: discounted(pick.base, pct), ends: daysLeft() } : null;
  return cacheDeal;
}

const discounted = (base, pct) => Math.max(5, Math.round((base * (1 - pct / 100)) / 5) * 5);

function daysLeft(now = new Date()) {
  const start = period(now) * PERIOD_DAYS * 864e5;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.max(0, Math.round((start + PERIOD_DAYS * 864e5 - today) / 864e5) - 1);
}

// Preis mit Rabatt (falls Kora gerade einen auf genau dieses Ding gibt)
export function priceOf(state, kind, id, base) {
  const d = currentDeal(state);
  return d && d.kind === kind && d.id === id ? d.price : base;
}
export const isDeal = (state, kind, id) => {
  const d = currentDeal(state);
  return !!d && d.kind === kind && d.id === id;
};
// Nach dem Kauf mit Rabatt: Deal ist verbraucht
export function useDeal(state, kind, id) {
  if (isDeal(state, kind, id)) state.dealUsed = period();
}

// Preis-Knopf-Text, durchgestrichen bei Rabatt
export function priceLabel(state, kind, id, base) {
  const p = priceOf(state, kind, id, base);
  return p < base ? `<s>${base}</s> ${p} 🪙` : `${base} 🪙`;
}

const LINES = [
  (d) => `Psst … sag das Jesse nicht, aber: <strong>${d.pct} % auf ${esc(d.name)}</strong> – falls du’s kaufen willst 🤫`,
  (d) => `Unter uns Quokkas: Für dich gibt’s <strong>${esc(d.name)}</strong> gerade ${d.pct} % günstiger. Jesse muss das nicht wissen 🤐`,
  (d) => `Ich hab da was geregelt … <strong>${d.pct} % Rabatt auf ${esc(d.name)}</strong>. Aber pssst! 🤫`,
  (d) => `Kleiner Freundschaftspreis: <strong>${esc(d.name)}</strong> für ${d.price} statt ${d.base} 🪙. Erzähl’s bloß nicht weiter 😉`,
];
const LINES_JESSE = [
  (d) => `Na Chef, auch du kriegst mal was: <strong>${d.pct} % auf ${esc(d.name)}</strong>. Ich hab’s dir nicht gesagt 😏`,
  (d) => `Ich weiß, du hast die Preise gemacht … aber <strong>${esc(d.name)}</strong> gibt’s für dich trotzdem ${d.pct} % billiger 🤫`,
];

export function dealBanner(state, koraImg) {
  const d = currentDeal(state);
  if (!d) return '';
  const jesse = state.name.trim().toLowerCase() === 'jesse';
  const lines = jesse ? LINES_JESSE : LINES;
  const line = lines[period() % lines.length](d);
  return `
    <section class="deal-banner">
      <span class="deal-kora">${koraImg('wink', 56)}</span>
      <div>
        <p>${line}</p>
        <small>⏳ ${d.ends === 0 ? 'Nur noch heute' : 'Noch bis morgen'} · danach such ich was Neues aus</small>
      </div>
    </section>`;
}
