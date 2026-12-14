// 🎨 Neues Design (Entwurf) – vorerst nur für Jesse sichtbar.
// Alles Optische steckt in ui2.css unter `html.ui2`; hier wird es nur ein-/ausgeschaltet,
// die Standard-Farben bekommen eine wärmere „Tinte & Papier“-Palette, die Leiste unten
// bekommt einen gleitenden Marker und Seitenwechsel blenden sanft ein.
import './ui2.css';

const isJesse = (state) => String(state?.name || '').trim().toLowerCase() === 'jesse';
export const ui2Allowed = (state) => isJesse(state);
export const ui2On = (state) => ui2Allowed(state) && !state?.ui2Off;

// Wärmere Standard-Palette (nur wenn kein gekauftes Farbschema aktiv ist)
const INK = {
  bg: '#13110e',
  card: '#1d1915',
  raise: '#24201b',
  deep: '#171410',
  track: '#2d2721',
  line: '#2f2923',
  'line-strong': '#463d34',
  text: '#f3ebdf',
  muted: '#a09382',
  accent: '#cf8a4f',
  'accent-2': '#efbf8e',
  'accent-bg': '#2d2219',
  'accent-bg-2': '#3a2b1e',
  'accent-line': '#5c412a',
};

export function applyUi2(state, { imitating = false } = {}) {
  const root = document.documentElement;
  const on = !imitating && ui2On(state);
  root.classList.toggle('ui2', on);
  if (!on) return;
  const theme = state.theme || 'nacht';
  if (theme === 'nacht') {
    for (const [k, v] of Object.entries(INK)) root.style.setProperty(`--${k}`, v);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', INK.bg);
  }
}

// Nach jedem render(): Marker in der Leiste + Einblenden beim Seitenwechsel
let lastTab = null;
let lastRoute = null;
let enterT = null;
export function afterUi2Render(route) {
  if (!document.documentElement.classList.contains('ui2')) {
    lastTab = null;
    lastRoute = route;
    return;
  }
  const bar = document.querySelector('.tabbar');
  const tabs = bar ? [...bar.querySelectorAll('.tab')] : [];
  const i = tabs.findIndex((t) => t.classList.contains('is-active'));
  if (bar && i >= 0) {
    bar.style.setProperty('--n', tabs.length);
    bar.style.setProperty('--i', i);
    bar.style.setProperty('--from', lastTab ?? i);
    lastTab = i;
  }
  if (route !== lastRoute) {
    const app = document.getElementById('app');
    app.classList.remove('ui2-enter');
    void app.offsetWidth;
    app.classList.add('ui2-enter');
    clearTimeout(enterT);
    enterT = setTimeout(() => app.classList.remove('ui2-enter'), 900);
  }
  lastRoute = route;
}

export function ui2Button(state) {
  if (!ui2Allowed(state)) return '';
  const on = ui2On(state);
  return `<button class="set-btn is-quiet garf-sim-btn${on ? ' is-on' : ''}" data-action="ui2-toggle">🎨 Neues Design${on ? ': AN' : ''}</button>`;
}
