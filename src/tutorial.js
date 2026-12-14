// 🧭 Tutorial – Kora zeigt beim allerersten Start, was wo ist.
// Läuft auf der Startseite: Ein Spotlight hebt jeweils einen Teil hervor, Kora erklärt ihn.
// Nochmal ansehen: Kora antippen → „Zeig mir nochmal die App“ oder Einstellungen.
import { koraImg } from './kora.js';
import { TOKEN_DAY_CAP } from './store.js';

const STEPS = [
  {
    mood: 'cheer',
    title: 'Willkommen! 🌿',
    text: 'Ich zeig dir kurz, wie alles funktioniert – dauert nur eine Minute. Du kannst jederzeit überspringen.',
  },
  {
    sel: '.kora',
    mood: 'love',
    title: 'Das bin ich – Kora',
    text: 'Tipp mich hier oben jederzeit an! Ich stell dir die Frage des Tages, erzähl Witze, geb dir Quest-Ideen und muntere dich auf.',
  },
  {
    sel: '.kora',
    mood: 'starry',
    title: '💌 Nachrichten ausrichten',
    text: 'Ich bin auch Postbote: Tipp mich an → „Jemandem was ausrichten“, Person wählen, schreiben. Ich sag Bescheid, dass es von dir kommt – und du kannst direkt antworten.',
  },
  {
    sel: '.offer-card',
    mood: 'jump',
    title: '🎬 Daily Offers',
    text: 'Jeden Morgen stelle ich dir drei Angebote zusammen. Annehmen, erledigen, Bonus kassieren – passt eins nicht, würfelst du es weg 🎲',
  },
  {
    sel: '.ring-wrap',
    mood: 'neutral',
    title: '⭕ Dein Tageskreis',
    text: 'Jede Quest bringt Punkte. Ist der Kreis voll, hast du dein Tagesziel geschafft. Alle Punkte zusammen machen dein Level.',
  },
  {
    sel: '.tab[href="#/quests"]',
    mood: 'jump',
    title: '⚔️ Quests',
    text: 'Hier sind alle Aufgaben, sortiert nach Kategorien – Sport, Struktur, Leben, Wissen, Soziales. Antippen, eintragen, Punkte holen 💪',
  },
  {
    sel: '.tab[href="#/journal"]',
    mood: 'calm',
    title: '📓 Journal',
    text: 'Schreib auf, wie dein Tag war, und halte ihn mit einem Foto des Tages fest. Gibt auch Punkte 😉',
  },
  {
    sel: '.tab[href="#/kapseln"]',
    mood: 'wink',
    title: '🛍️ Shop',
    text: `Für Punkte bekommst du auch Tokens 🪙 (bis zu ${TOKEN_DAY_CAP} am Tag). Damit gibt’s Kapseln, Farben und Hintergründe – und manchmal einen geheimen Rabatt von mir 🤫`,
  },
  {
    sel: '.tab[href="#/freunde"]',
    mood: 'love',
    title: '🏆 Freunde',
    text: 'Mit dem Gruppen-Passwort siehst du das Scoreboard und die Tagesfotos der anderen, kannst Kapseln tauschen – und mir Nachrichten mitgeben.',
  },
  {
    sel: '.tab[href="#/profil"]',
    mood: 'starry',
    title: '👤 Profil',
    text: 'Level, Rang, Stats und Einstellungen. Der Rang zählt nur die letzten 30 Tage – also dranbleiben! Farben änderst du dort auch.',
  },
  {
    mood: 'stand',
    title: 'Das war’s! 🎉',
    text: 'Wenn du mal was vergisst: Tipp mich an → „Zeig mir nochmal die App“. Jetzt hol dir die ersten Punkte!',
    last: true,
  },
];

let step = 0;
let el = null;
let onDone = null;

export const tutorialOpen = () => !!el;

export function startTutorial(done) {
  if (el) return;
  step = 0;
  onDone = done;
  el = document.createElement('div');
  el.className = 'tour';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', 'Tutorial');
  document.body.appendChild(el);
  document.body.classList.add('tour-open');
  el.addEventListener('click', onClick);
  window.addEventListener('resize', place);
  show();
}

function finish() {
  window.removeEventListener('resize', place);
  el?.remove();
  el = null;
  document.body.classList.remove('tour-open');
  window.scrollTo(0, 0);
  onDone?.();
}

function onClick(e) {
  const a = e.target.closest('[data-tour]')?.dataset.tour;
  if (a === 'skip') return finish();
  if (a === 'back') step = Math.max(0, step - 1);
  else if (a === 'next') {
    if (STEPS[step].last) return finish();
    step++;
  } else return;
  show();
}

const target = () => {
  const sel = STEPS[step].sel;
  if (!sel) return null;
  // Gibt’s mehrere (z. B. Leiste unten + Seitenleiste am PC), nimm die sichtbare
  return [...document.querySelectorAll(sel)].find((n) => n.getClientRects().length && n.offsetWidth) || null;
};

function show() {
  const s = STEPS[step];
  const t = target();
  if (t && !t.closest('.tabbar')) t.scrollIntoView({ block: 'center' });
  el.innerHTML = `
    <div class="tour-spot ${t ? '' : 'is-none'}"></div>
    <div class="tour-card">
      <div class="tour-kora">${koraImg(s.mood, s.mood === 'stand' ? 96 : 72)}</div>
      <div class="tour-body">
        <h3>${s.title}</h3>
        <p>${s.text}</p>
        <div class="tour-dots">${STEPS.map((_, i) => `<i class="${i === step ? 'is-on' : ''}"></i>`).join('')}</div>
        <div class="tour-btns">
          ${s.last ? '' : '<button class="tour-skip" data-tour="skip">Überspringen</button>'}
          ${step ? '<button class="set-btn is-quiet" data-tour="back">‹</button>' : ''}
          <button class="set-btn" data-tour="next">${s.last ? 'Los geht’s! 🚀' : step ? 'Weiter' : 'Zeig her!'}</button>
        </div>
      </div>
    </div>`;
  place();
  el.querySelector('[data-tour="next"]')?.focus({ preventScroll: true });
}

// Spotlight um das Ziel legen, Karte auf die andere Bildschirmhälfte
function place() {
  if (!el) return;
  const t = target();
  const spot = el.querySelector('.tour-spot');
  const card = el.querySelector('.tour-card');
  if (!t) {
    card.classList.remove('is-top');
    card.classList.add('is-center');
    return;
  }
  const r = t.getBoundingClientRect();
  const pad = 6;
  Object.assign(spot.style, {
    left: `${r.left - pad}px`,
    top: `${r.top - pad}px`,
    width: `${r.width + pad * 2}px`,
    height: `${r.height + pad * 2}px`,
  });
  card.classList.remove('is-center');
  card.classList.toggle('is-top', r.top + r.height / 2 > window.innerHeight / 2);
}
