// 🎉 Version, Änderungen und „Was ist neu?“
//
// Wer Kora schon vor 1.0 benutzt hat, sieht das einmal groß (mit Konfetti und Geschenk:
// Abzeichen „Kora 1.0“ + Erfolg „Von Anfang an“ aus der Geschenk-Stufe). Wer neu dazukommt,
// bekommt beides still mit – für die ist ja eh alles neu.
import { confetti } from './fx.js';

export const VERSION = '1.0.0';
export const MAJOR = '1.0';
const BASE = import.meta.env.BASE_URL;

export const CHANGELOG = [
  {
    v: '1.0',
    when: 'Dezember 2026',
    title: 'Das große Update',
    items: [
      ['🎲', 'Lass uns was machen', 'Würdest du eher, Glückskekse, Komplimente und Gute-Nacht-Geschichten mit Kora'],
      ['🧘', 'Kurz durchatmen', 'Drei Atemübungen mit Kora – einmal am Tag +5 P'],
      ['📊', 'Statistik', '12-Wochen-Kalender, deine Wochentage, Kategorien, Lieblings-Quests und Rekorde'],
      ['📽️', 'Rückblicke', 'Jede Woche und zum Jahresende als Story – mit Andenken'],
      ['🥞', 'Pfannkuchen-Turm', 'Neues Spiel! Stapeln, Erdbeeren sammeln, nicht umkippen'],
      ['🤝', 'Team-Wochenziel', 'Alle sammeln zusammen – schafft ihr’s, gibt’s Tokens für jeden'],
      ['🎆', 'Silvester', 'Feuerwerk mit Countdown, Neujahrs-Glückstaler und Vorsätze mit Kora'],
      ['🏆', '9 neue Erfolge', 'Für Atmen, Glückskekse, Geschichten, Vorsätze, Teamwork und mehr'],
      ['💬', 'Mehr Kora', '17 neue Gespräche, 11 neue Fragen, neue Witze, Rätsel und Quokka-Fakten'],
    ],
  },
  {
    v: '0.x',
    when: 'Die Anfänge',
    title: 'So fing alles an',
    items: [
      ['🦘', 'Kora', 'Quests, Punkte, Level, Ränge und tägliche Angebote'],
      ['🎰', 'Kapseln & Shop', 'Sammeln, tauschen, Abzeichen und Ringe'],
      ['🎮', 'Spiele', 'Beerenjagd, Memory, Hüpfrennen, Möwen-Alarm und Kora im All'],
      ['👋', 'Freunde', 'Scoreboard, Tagesfotos, Reaktionen und Nachrichten über Kora'],
    ],
  },
];

// Schon vor 1.0 dabei? (Punkte an einem Tag vor heute)
export function whatsNewDue(state, today) {
  if (state.seenVersion === MAJOR) return false;
  return Object.keys(state.history || {}).some((d) => d < today);
}

let el = null;
export const whatsNewOpen = () => !!el;

// gift: true → mit Geschenk-Knopf · onClose(claimed)
export function openWhatsNew({ gift = false, onClose } = {}) {
  if (el) return;
  const [cur, ...old] = CHANGELOG;
  el = document.createElement('div');
  el.className = 'wn';
  el.innerHTML = `
    <div class="wn-sheet" role="dialog" aria-modal="true" aria-label="Was ist neu in Kora ${cur.v}">
      <button class="wn-x" data-wn="close" aria-label="Schließen">×</button>
      <div class="wn-hero">
        <img src="${BASE}kora/starry.webp" alt="" />
        <span class="wn-ver">${cur.v}</span>
      </div>
      <h2>${gift ? `Kora ${cur.v} ist da! 🎉` : `Was ist neu in ${cur.v}?`}</h2>
      <p class="wn-sub">${gift ? 'Das größte Update bisher – Jesse und ich haben richtig durchgezogen. Schau mal:' : cur.title}</p>
      <ul class="wn-list">
        ${cur.items.map(([i, t, d]) => `<li><span class="wn-icon">${i}</span><span><strong>${t}</strong><small>${d}</small></span></li>`).join('')}
      </ul>
      ${
        gift
          ? `<div class="wn-gift">
               <span>🎁</span>
               <span><strong>Mein Geschenk zu 1.0</strong><small>Abzeichen „Kora 1.0“ 🎉 + Erfolg „Von Anfang an“</small></span>
             </div>
             <button class="set-btn wn-go" data-wn="claim">🎉 Auspacken!</button>`
          : `${old
              .map(
                (o) => `<h3 class="wn-old">${o.v} · ${o.when}</h3>
                  <ul class="wn-list is-old">${o.items.map(([i, t, d]) => `<li><span class="wn-icon">${i}</span><span><strong>${t}</strong><small>${d}</small></span></li>`).join('')}</ul>`
              )
              .join('')}
             <button class="set-btn wn-go" data-wn="close">Schließen</button>`
      }
    </div>`;
  document.body.appendChild(el);
  document.body.classList.add('wn-open');
  requestAnimationFrame(() => el?.classList.add('is-in'));
  if (gift) setTimeout(() => el && confetti({ count: 120, duration: 2600 }), 350);
  const close = (claimed) => {
    if (!el) return;
    const node = el;
    el = null;
    node.classList.remove('is-in');
    document.body.classList.remove('wn-open');
    setTimeout(() => node.remove(), 250);
    onClose?.(claimed);
  };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-wn]');
    if (b?.dataset.wn === 'claim') {
      confetti({ count: 220, duration: 3800 });
      navigator.vibrate?.([30, 40, 60]);
      return close(true);
    }
    if (b?.dataset.wn === 'close' || e.target === el) close(false);
  });
}
