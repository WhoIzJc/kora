// 🎆 Silvester & Neujahr + 🎯 Vorsätze
//
// 31.12.: Karte auf der Startseite → Feuerwerk mit Live-Countdown bis Mitternacht.
// 1.–3.1.: „Frohes neues Jahr“ → Feuerwerk + einmal ein 🍀 Glückstaler (Tokens).
// Danach fragt Kora nach Vorsätzen (höchstens 3, kurz). Von Februar an fragt sie in den
// ersten 10 Tagen jedes Monats einmal nach, wie’s läuft. Geschafft → Konfetti + Erfolg.
import { fireworksShow, confetti } from './fx.js';
import { loadState, saveState, dayKey } from './store.js';
import { esc } from './util.js';

// Balancing: XMAS_GIFT (500) ist das große Geschenk – zum neuen Jahr gibt’s ein Fünftel davon.
export const NEWYEAR_GIFT = 100;
export const RES_MAX = 3;
const RES_LEN = 80;

export function nyPhase(now = new Date()) {
  const m = now.getMonth();
  const d = now.getDate();
  if (m === 11 && d === 31) return 'eve';
  if (m === 0 && d <= 3) return 'new';
  return null;
}
export const nyGiftReady = (state, now = new Date()) => nyPhase(now) === 'new' && state.nyGift !== now.getFullYear();

// Ab dem 26.12. schreibt man schon für das nächste Jahr
export const resYear = (now = new Date()) => (now.getMonth() === 11 && now.getDate() >= 26 ? now.getFullYear() + 1 : now.getFullYear());
const resSeason = (now = new Date()) => (now.getMonth() === 11 && now.getDate() >= 26) || now.getMonth() === 0;
export const resItems = (state, year = resYear()) => state.resolutions?.[year]?.items || [];
const ensureRes = (s, year = resYear()) => {
  s.resolutions ??= {};
  return (s.resolutions[year] ??= { items: [], checks: {} });
};
export const resolutionsDone = (state) => Object.values(state.resolutions || {}).reduce((n, r) => n + (r.items || []).filter((i) => i.done).length, 0);
// Im Kora-Menü: zwischen den Jahren immer, sonst wenn es welche gibt
export const resMenuShown = (state) => resSeason() || resItems(state).length > 0;
// Nach dem Feuerwerk einmal fragen (wenn noch keine da sind)
export const resAskDue = (state) => resSeason() && !resItems(state).length && state.resAsked !== resYear();

// 🗓️ Monats-Check: Feb–Dez, 1.–10., wenn noch was offen ist, einmal pro Monat
const ym = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
export function resCheckDue(state, now = new Date()) {
  const r = state.resolutions?.[now.getFullYear()];
  if (!r || now.getMonth() < 1 || now.getDate() > 10) return false;
  if (!r.items.some((i) => !i.done)) return false;
  return !r.checks?.[ym(now)];
}
export function resCheckClaim(state, now = new Date()) {
  const r = state.resolutions?.[now.getFullYear()];
  if (r) (r.checks ??= {})[ym(now)] = 'asked';
}

const short = (t, n = 26) => (t.length > n ? `${t.slice(0, n - 1).trim()}…` : t);
const listHtml = (items) =>
  `<span class="res-list">${items.map((i) => `<span class="${i.done ? 'is-done' : ''}">${i.done ? '✅' : '🎯'} ${esc(i.text)}</span>`).join('')}</span>`;

function addItem(s, text) {
  const r = ensureRes(s);
  if (r.items.length >= RES_MAX) return false;
  r.items.push({ id: `r${Date.now().toString(36)}${r.items.length}`, text, done: false, at: dayKey() });
  s.resAsked = resYear();
  return true;
}
function addRes(v) {
  const t = String(v || '').trim().replace(/\s+/g, ' ').slice(0, RES_LEN);
  if (t.length < 2) return null; // → Eingabefeld wackelt
  const s = loadState();
  if (!addItem(s, t)) return 'resList';
  saveState(s);
  return 'resAdded';
}
let lastDone = '';
function markDone(s, id) {
  const it = resItems(s).find((i) => i.id === id);
  if (!it || it.done) return;
  it.done = true;
  it.doneAt = dayKey();
  lastDone = it.text;
  setTimeout(() => confetti({ count: 180 }), 150);
  navigator.vibrate?.([40, 50, 40]);
}
const check = (answer) => (s) => {
  const r = s.resolutions?.[new Date().getFullYear()];
  if (r) (r.checks ??= {})[ym()] = answer;
};

const RES_IDEAS = [
  'Jeden Tag 10 Minuten bewegen 🏃',
  'Mehr Wasser trinken 💧',
  'Öfter mal das Handy weglegen 📵',
  'Ein Buch pro Monat lesen 📚',
  'Früher ins Bett gehen 😴',
  'Öfter Freunde treffen 🫂',
  'Was Neues lernen 🧠',
  'Mehr rausgehen 🌳',
  'Netter zu mir selbst sein 💛',
  'Öfter Tagebuch schreiben 📓',
  'Weniger Süßkram naschen 🍭',
  'Öfter Danke sagen 🙏',
];
let ideas = [];

export const NY_DIALOGS = {
  resAsk: {
    mood: (state) => (resItems(state).length >= RES_MAX ? 'wink' : 'question'),
    text: (state) => {
      const items = resItems(state);
      if (items.length >= RES_MAX) return `Du hast schon ${RES_MAX} Vorsätze – mehr wär zu viel des Guten 😄 Lieber drei richtig als zehn halb!`;
      return `${items.length ? 'Was nimmst du dir noch vor?' : `Neues Jahr, neues Glück! 🍀 Hast du Vorsätze für ${resYear()}?`} Schreib mir einen auf – ich frag dann ab und zu nach, wie’s läuft 😊
        <textarea class="dlg-input" data-dlg-input maxlength="${RES_LEN}" rows="2" placeholder="z. B. Öfter rausgehen 🌳"></textarea>`;
    },
    options: (state) =>
      resItems(state).length >= RES_MAX
        ? [
            { label: '🎯 Zeig sie mir', next: 'resList' },
            { label: 'Zurück', next: 'menu' },
          ]
        : [
            { label: '✍️ Aufschreiben', run: addRes },
            { label: '💡 Gib mir Ideen', next: 'resIdeas' },
            ...(resItems(state).length ? [{ label: 'Doch nicht', next: 'resList' }] : [{ label: 'Lieber nicht', next: 'resNo' }]),
          ],
  },
  resIdeas: {
    prepare: (state) => {
      const have = resItems(state).map((i) => i.text);
      ideas = RES_IDEAS.filter((x) => !have.includes(x))
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
    },
    mood: 'cheer',
    text: 'Wie wär’s mit einem davon? 👇 Klein anfangen ist das Geheimnis!',
    options: () => [
      ...ideas.map((x) => ({ label: x, set: (s) => addItem(s, x), next: 'resAdded' })),
      { label: '🔄 Andere Ideen', next: 'resIdeas' },
      { label: '✍️ Ich schreib lieber selbst', next: 'resAsk' },
    ],
  },
  resAdded: {
    mood: 'starry',
    text: (state) => {
      const items = resItems(state);
      return `Notiert! 📝 ${listHtml(items)}${
        items.length < RES_MAX ? 'Noch einer – oder reicht das?' : 'Drei Stück – perfekt! 🎯'
      } Ich frag dich jeden Monat mal, wie’s läuft 😉`;
    },
    options: (state) => [
      ...(resItems(state).length < RES_MAX ? [{ label: '➕ Noch einen', next: 'resAsk' }] : []),
      { label: 'Fertig 💛', close: true },
    ],
  },
  resList: {
    mood: (state) => {
      const items = resItems(state);
      return items.length && items.every((i) => i.done) ? 'starry' : 'neutral';
    },
    text: (state) => {
      const items = resItems(state);
      if (!items.length) return `Für ${resYear()} hast du noch keine Vorsätze. Wollen wir welche aufschreiben? 🎯`;
      const done = items.filter((i) => i.done).length;
      return `Deine Vorsätze für ${resYear()}: ${listHtml(items)}${
        done === items.length ? 'Alle geschafft! Du bist unglaublich 🤩' : done ? `${done} von ${items.length} geschafft – weiter so! 💪` : 'Tippe einen an, wenn du ihn geschafft hast 🙌'
      }`;
    },
    options: (state) => {
      const items = resItems(state);
      return [
        ...items.filter((i) => !i.done).map((i) => ({ label: `✅ „${esc(short(i.text))}“ geschafft!`, set: (s) => markDone(s, i.id), next: 'resYay' })),
        ...(items.length < RES_MAX ? [{ label: '➕ Neuer Vorsatz', next: 'resAsk' }] : []),
        ...(items.length ? [{ label: '🗑️ Einen streichen', next: 'resDel' }] : []),
        { label: 'Zurück', next: 'menu' },
      ];
    },
  },
  resYay: {
    mood: 'jump',
    text: (state) => {
      const items = resItems(state);
      const all = items.length && items.every((i) => i.done);
      return `JAAA! 🎉 „${esc(lastDone || 'Dein Vorsatz')}“ – geschafft! Ich bin sooo stolz auf dich 🥹${all ? '<br /><br />Und das war der letzte – ALLE Vorsätze erledigt! Wer macht sowas?! Du! 👑' : ''}`;
    },
    options: [
      { label: 'Danke, Kora! 💛', close: true },
      { label: '🎯 Zu meinen Vorsätzen', next: 'resList' },
    ],
  },
  resDel: {
    mood: 'calm',
    text: 'Welchen willst du streichen? Ist völlig okay – Pläne dürfen sich ändern 🙂',
    options: (state) => [
      ...resItems(state).map((i) => ({
        label: `🗑️ ${esc(short(i.text))}`,
        set: (s) => {
          const r = s.resolutions?.[resYear()];
          if (r) r.items = r.items.filter((x) => x.id !== i.id);
        },
        next: 'resList',
      })),
      { label: 'Doch nicht', next: 'resList' },
    ],
  },
  resNo: {
    mood: 'wink',
    text: 'Auch gut! Mein Vorsatz ist sowieso der beste: einfach weiter jeden Tag ein bisschen was schaffen – zusammen mit dir 💛',
    options: [{ label: 'Klingt perfekt 🐾', close: true }],
  },
  // 🗓️ Monats-Check
  resCheck: {
    mood: 'question',
    text: (state) => {
      const items = resItems(state, new Date().getFullYear());
      return `Monats-Check! 🗓️ Wie läuft’s mit deinen Vorsätzen? ${listHtml(items)}`;
    },
    options: (state) => [
      { label: '💪 Läuft super!', set: check('good'), next: 'resCheckGood' },
      { label: '😅 Geht so', set: check('meh'), next: 'resCheckMeh' },
      { label: '🙈 Ehrlich gesagt … vergessen', set: check('forgot'), next: 'resCheckForgot' },
      ...(resItems(state, new Date().getFullYear()).some((i) => !i.done) ? [{ label: '✅ Einen hab ich geschafft!', set: check('good'), next: 'resList' }] : []),
    ],
  },
  resCheckGood: {
    mood: 'jump',
    text: 'Yes! 🔥 Genau so! Ich glaub fest an dich – nächsten Monat frag ich wieder 😏',
    options: [{ label: 'Danke, Kora! 💛', close: true }],
  },
  resCheckMeh: {
    mood: 'cheer',
    text: '„Geht so“ ist viel besser als „gar nicht“! Kleine Schritte zählen auch 🐾 Vielleicht machst du heute eine Mini-Quest dafür?',
    options: [
      { label: '💡 Gib mir eine Idee', next: 'idea' },
      { label: 'Mach ich! 💪', close: true },
    ],
  },
  resCheckForgot: {
    mood: 'wink',
    text: 'Haha, passiert den Besten 🙈 Genau dafür frag ich ja! Heute ist ein super Tag, um wieder anzufangen.',
    options: [
      { label: 'Stimmt! Neustart 💪', close: true },
      { label: '🗑️ Einen streichen', next: 'resDel' },
    ],
  },
};

// ---------------------------------------------------------------- Startseite
const clock = (sec) => {
  const h = Math.floor(sec / 3600);
  const m = Math.floor(sec / 60) % 60;
  const s = sec % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export function newYearCard(state, now = new Date()) {
  const p = nyPhase(now);
  if (!p) return '';
  if (p === 'eve') {
    const Y = now.getFullYear() + 1;
    const min = Math.max(1, Math.ceil((new Date(Y, 0, 1) - now) / 60000));
    const left = min >= 60 ? `Noch ${Math.floor(min / 60)} Std ${min % 60} Min` : `Noch ${min} Min`;
    return `
      <button class="ny-card" data-action="ny-show">
        <span class="ny-card-icon">🎆</span>
        <span><strong>Silvester mit Kora!</strong><small>${left} bis ${Y} · antippen fürs Feuerwerk</small></span>
        <span class="recap-card-go">›</span>
      </button>`;
  }
  const gift = nyGiftReady(state, now);
  return `
    <button class="ny-card${gift ? ' is-gift' : ''}" data-action="ny-show">
      <span class="ny-card-icon">${gift ? '🍀' : '🥂'}</span>
      <span><strong>Frohes neues Jahr ${now.getFullYear()}!</strong><small>${gift ? 'Kora hat einen Glückstaler für dich – antippen 🎆' : 'Antippen für ein kleines Feuerwerk 🎆'}</small></span>
      <span class="recap-card-go">›</span>
    </button>`;
}

// gift(): gibt die geschenkten Tokens zurück (oder 0) · onClose: danach
export function openNewYearShow({ gift, onClose } = {}) {
  if (document.querySelector('.fw-show')) return;
  const now = new Date();
  const eve = nyPhase(now) === 'eve';
  const Y = eve ? now.getFullYear() + 1 : now.getFullYear();
  let timer = 0;
  const show = fireworksShow({
    onClose: () => {
      clearInterval(timer);
      onClose?.();
    },
  });
  const happy = () => {
    const g = gift?.() || 0;
    show.setText(String(Y), `Frohes neues Jahr! 🥂${g ? `<br />🍀 Mein Glückstaler für dich: +${g} 🪙` : '<br />Auf ein Jahr voller kleiner Siege 💛'}`);
    confetti({ count: 220, duration: 4500 });
  };
  if (!eve) return happy();
  const target = new Date(Y, 0, 1).getTime();
  let done = false;
  const tick = () => {
    const ms = target - Date.now();
    if (ms <= 0) {
      if (!done) {
        done = true;
        navigator.vibrate?.([80, 60, 80, 60, 250]);
        happy();
      }
      return;
    }
    const sec = Math.ceil(ms / 1000);
    if (sec <= 10) show.setText(String(sec), 'Gleich ist es so weit … 🤩');
    else show.setText(clock(sec), `bis ${Y} 🎆`);
  };
  tick();
  timer = setInterval(tick, 250);
}

// ---------------------------------------------------------------- Profil
export function resolutionsCard(state) {
  const items = resItems(state);
  if (!items.length && !resSeason()) return '';
  const done = items.filter((i) => i.done).length;
  return `
    <h2 class="section-title section-gap">🎯 Vorsätze ${resYear()}</h2>
    <button class="set-card res-card" data-action="res-open">
      ${
        items.length
          ? `<ul class="res-items">${items.map((i) => `<li class="${i.done ? 'is-done' : ''}"><span>${i.done ? '✅' : '🎯'}</span>${esc(i.text)}</li>`).join('')}</ul>
             <small>${done === items.length ? 'Alle geschafft! 👑' : `${done} von ${items.length} geschafft · antippen zum Abhaken`}</small>`
          : `<span class="res-empty">Noch keine Vorsätze – schreib mit Kora bis zu ${RES_MAX} auf ✍️</span>`
      }
    </button>`;
}
