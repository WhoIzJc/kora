// 🧑 Mini-Jesse in Hannas Profil (für die anderen) – wie Garfungle bei Uli.
// Ganz simpel: sitzt immer in derselben Pose, antippen → sagt Hallo.
import { isDevName } from './util.js';
import { loadState } from './store.js';

const BASE = import.meta.env.BASE_URL;
const lower = (s) => String(s || '').trim().toLowerCase();
// 🛠️ Jesses „Hanna simulieren“: eigenes Profil so zeigen, wie die anderen Hannas sehen
const simHanna = (state) => isDevName(state?.name) && !!state?.simHanna;

// In einem Profil zeigen? Bei Hanna, sobald sie Mini-Jesse kennengelernt hat (kein Spoiler vorher)
export const showMjInProfile = (m, state) => (!!m?.mj && lower(m?.name) === 'hanna') || (!!m?.me && simHanna(state));
export const showMjOnOwnProfile = (state) => simHanna(state);

export const profileMjHtml = () => '<div class="mj-profile-slot" data-mj-profile></div>';

const HELLO = ['Hallo, {name}! 👋', 'Hallo! 👋', 'Hey {name}! 👋'];

export function hydrateProfileMj(root) {
  root.querySelectorAll('[data-mj-profile]').forEach((slot) => {
    if (slot.firstChild) return;
    const box = document.createElement('div');
    box.className = 'mj-in-profile';
    box.setAttribute('role', 'button');
    box.setAttribute('aria-label', 'Mini-Jesse antippen');
    box.innerHTML = `<img src="${BASE}minijesse/body-sit.webp" alt="" draggable="false" /><span class="mj-profile-say" hidden></span>`;
    const say = box.querySelector('.mj-profile-say');
    let t = null;
    box.addEventListener('click', (e) => {
      e.stopPropagation(); // Profil-Fenster nicht schließen
      const name = lower(loadState().name);
      const nice = name ? name[0].toUpperCase() + name.slice(1) : '';
      say.textContent = HELLO[Math.floor(Math.random() * HELLO.length)].replace('{name}', nice).replace(/, !| !/, '!');
      say.hidden = false;
      box.classList.remove('is-hop');
      void box.offsetWidth;
      box.classList.add('is-hop');
      clearTimeout(t);
      t = setTimeout(() => (say.hidden = true), 2600);
    });
    box.addEventListener('contextmenu', (e) => e.preventDefault());
    slot.appendChild(box);
  });
}
