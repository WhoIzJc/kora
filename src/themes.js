import { priceOf, priceLabel, useDeal, isDeal } from './deals.js';
// Farbschemata 🎨 – im Shop mit Tokens kaufbar, dann jederzeit wechselbar.
// Jedes Schema setzt die CSS-Variablen aus style.css (:root).
//
// Balancing (Tokens ≈ Punkte, ein guter Tag ≈ 100):
//   Standard gratis · normale Schemata 315–365 (≈ 3 gute Tage) · besondere 485–520 · Special 1.740
//   Jedes Ding hat einen leicht anderen Preis. Kora gibt manchmal heimlich Rabatt (deals.js).
import { esc } from './util.js';

export const THEMES = [
  {
    id: 'nacht', name: 'Quokka-Nacht', icon: '🌙', price: 0,
    vars: { bg: '#0f1115', card: '#1a1d24', track: '#252933', text: '#f2f3f5', muted: '#8b909c', raise: '#20232b', deep: '#15181e',
      line: '#262a33', 'line-strong': '#3a3f4b', accent: '#a77b56', 'accent-2': '#d9a88a', 'accent-bg': '#2a2420', 'accent-bg-2': '#352c26', 'accent-line': '#3a3029' },
  },
  {
    id: 'ozean', name: 'Rottnest-Ozean', icon: '🌊', price: 340,
    vars: { bg: '#0a121e', card: '#122035', track: '#1c2d47', text: '#eef5ff', muted: '#8aa2c2', raise: '#15263f', deep: '#0e1828',
      line: '#1f3150', 'line-strong': '#2f4a72', accent: '#3d8bfd', 'accent-2': '#8fc1ff', 'accent-bg': '#132c52', 'accent-bg-2': '#1a3a68', 'accent-line': '#24497f' },
  },
  {
    id: 'wald', name: 'Eukalyptus-Wald', icon: '🌿', price: 315,
    vars: { bg: '#0c130f', card: '#15211a', track: '#203126', text: '#eef6f0', muted: '#8ea596', raise: '#18261e', deep: '#101a14',
      line: '#22362a', 'line-strong': '#335140', accent: '#2ec27e', 'accent-2': '#8fe0b5', 'accent-bg': '#163024', 'accent-bg-2': '#1d3f2f', 'accent-line': '#265a40' },
  },
  {
    id: 'beere', name: 'Beeren-Smoothie', icon: '🍓', price: 365,
    vars: { bg: '#160d13', card: '#23151e', track: '#33202c', text: '#fcf0f5', muted: '#b394a5', raise: '#281923', deep: '#1b1118',
      line: '#382230', 'line-strong': '#553447', accent: '#e64980', 'accent-2': '#ff9fc0', 'accent-bg': '#3a1a2b', 'accent-bg-2': '#4a2036', 'accent-line': '#62294a' },
  },
  {
    id: 'lavendel', name: 'Lavendel-Traum', icon: '🪻', price: 355,
    vars: { bg: '#110e1b', card: '#1d182e', track: '#2a2340', text: '#f4f1ff', muted: '#a39cbe', raise: '#211b35', deep: '#161223',
      line: '#2d2547', 'line-strong': '#443a68', accent: '#9775fa', 'accent-2': '#c9b8ff', 'accent-bg': '#2a2149', 'accent-bg-2': '#352a5c', 'accent-line': '#463878' },
  },
  {
    id: 'sunset', name: 'Sonnenuntergang', icon: '🌅', price: 520,
    vars: { bg: '#170d0a', card: '#261711', track: '#38241a', text: '#fff3ea', muted: '#c19e89', raise: '#2c1b14', deep: '#1d110d',
      line: '#3d271c', 'line-strong': '#5c3b29', accent: '#ff6b35', 'accent-2': '#ffb38f', 'accent-bg': '#40200f', 'accent-bg-2': '#522a14', 'accent-line': '#6e391b' },
  },
  {
    id: 'sand', name: 'Strand am Tag', icon: '🏖️', price: 485, light: true,
    vars: { bg: '#f3ede3', card: '#fffaf3', track: '#e4dacb', text: '#2b2520', muted: '#7d7268', raise: '#f8f1e7', deep: '#ece3d6',
      line: '#e2d6c5', 'line-strong': '#cbbba5', accent: '#b07a4a', 'accent-2': '#8a5528', 'accent-bg': '#f1e0cc', 'accent-bg-2': '#ead2b6', 'accent-line': '#dcbf9c' },
  },
  {
    id: 'kaffee', name: 'Flat White', icon: '☕', price: 305,
    vars: { bg: '#130f0c', card: '#211a15', track: '#30261f', text: '#f7efe8', muted: '#ad9a8a', raise: '#261e18', deep: '#181310',
      line: '#352a22', 'line-strong': '#4f3f33', accent: '#c8915f', 'accent-2': '#ecc8a3', 'accent-bg': '#33251a', 'accent-bg-2': '#402e20', 'accent-line': '#55402c' },
  },
  {
    id: 'minze', name: 'Minz-Eis', icon: '🍃', price: 330,
    vars: { bg: '#0b1414', card: '#132222', track: '#1d3332', text: '#ecfbf8', muted: '#8fb0aa', raise: '#162827', deep: '#0f1b1b',
      line: '#1f3837', 'line-strong': '#2e5450', accent: '#3fd6bf', 'accent-2': '#a6f0e3', 'accent-bg': '#123532', 'accent-bg-2': '#17443f', 'accent-line': '#1f5a54' },
  },
  {
    id: 'kirschbluete', name: 'Kirschblüte', icon: '🌸', price: 495, light: true,
    vars: { bg: '#fbeff2', card: '#fffafb', track: '#f0dbe1', text: '#3a2530', muted: '#8f7280', raise: '#fdf4f6', deep: '#f5e4e9',
      line: '#efd6de', 'line-strong': '#dcb5c1', accent: '#d9577f', 'accent-2': '#a8325a', 'accent-bg': '#fbdde6', 'accent-bg-2': '#f6cbd8', 'accent-line': '#eeb3c5' },
  },
  {
    id: 'cyber', name: 'Neon-City', icon: '🌃', price: 560,
    vars: { bg: '#07060f', card: '#120f24', track: '#1d1838', text: '#f3f0ff', muted: '#9a92c4', raise: '#16122c', deep: '#0c0a19',
      line: '#221c44', 'line-strong': '#3a2f73', accent: '#ff2fb3', 'accent-2': '#30e8ff', 'accent-bg': '#2a0f3d', 'accent-bg-2': '#36124f', 'accent-line': '#5a1d7c' },
  },
  {
    id: 'gold', name: 'Goldene Kora', icon: '👑', price: 1740, special: true,
    vars: { bg: '#100d06', card: '#1d170b', track: '#2c2311', text: '#fff8e6', muted: '#bba878', raise: '#231c0e', deep: '#151108',
      line: '#33290f', 'line-strong': '#5a4818', accent: '#e8b923', 'accent-2': '#ffe08a', 'accent-bg': '#3a2e0c', 'accent-bg-2': '#4a3a10', 'accent-line': '#6b5414' },
  },
];

const byId = (id) => THEMES.find((t) => t.id === id) || THEMES[0];
export const ownsTheme = (state, id) => byId(id).price === 0 || (state.themesOwned || []).includes(id);

export function applyTheme(state) {
  const t = byId(state?.theme);
  const root = document.documentElement;
  for (const [k, v] of Object.entries(t.vars)) root.style.setProperty(`--${k}`, v);
  root.style.colorScheme = t.light ? 'light' : 'dark';
  root.classList.toggle('theme-light', !!t.light);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t.vars.bg);
}

export function themeShop(state) {
  const current = byId(state.theme).id;
  return `
    <h2 class="section-title section-gap">🎨 Farbschemata</h2>
    <p class="tab-sub shop-sub">Einmal kaufen, für immer behalten – und jederzeit wechseln.</p>
    <div class="theme-grid">
      ${THEMES.map((t) => {
        const owned = ownsTheme(state, t.id);
        const active = t.id === current;
        const v = t.vars;
        const btn = active
          ? '<span class="theme-state">✓ Aktiv</span>'
          : owned
            ? `<button class="set-btn" data-action="theme-use" data-theme="${t.id}">Benutzen</button>`
            : `<button class="set-btn" data-action="shop-ask" data-kind="theme" data-id="${t.id}">${priceLabel(state, 'theme', t.id, t.price)}</button>`;
        return `
          <article class="theme-card ${active ? 'is-active' : ''}${t.special ? ' is-special' : ''}${isDeal(state, 'theme', t.id) && !owned ? ' is-deal' : ''}" style="--p-bg:${v.bg};--p-card:${v.card};--p-text:${v.text};--p-accent:${v.accent};--p-accent2:${v['accent-2']}">
            <button class="cos-look" data-action="shop-ask" data-kind="theme" data-id="${t.id}" aria-label="Vorschau"><div class="theme-preview" aria-hidden="true">
              <span class="tp-bar"></span><span class="tp-card"><i></i><b></b></span><span class="tp-dot"></span>
            </div></button>
            <strong>${t.icon} ${esc(t.name)}</strong>
            ${btn}
            ${owned && t.price > 0 ? `<button class="cos-gift" data-action="shop-ask" data-kind="theme" data-id="${t.id}" data-gift="1">🎁 verschenken</button>` : ''}
          </article>`;
      }).join('')}
    </div>`;
}

// gibt eine Toast-Nachricht zurück (oder null)
export function themeAction(action, id, state) {
  const t = byId(id);
  if (action === 'theme-use' && ownsTheme(state, t.id)) {
    state.theme = t.id;
    return `${t.icon} ${t.name} ist jetzt aktiv!`;
  }
  if (action === 'theme-buy' && !ownsTheme(state, t.id)) {
    const price = priceOf(state, 'theme', t.id, t.price);
    if (state.tokens < price) return null;
    state.tokens -= price;
    useDeal(state, 'theme', t.id);
    state.themesOwned = [...new Set([...(state.themesOwned || []), t.id])];
    state.theme = t.id;
    return `Gekauft! ${t.icon} ${t.name} ist jetzt dein Farbschema 🎨`;
  }
  return null;
}
