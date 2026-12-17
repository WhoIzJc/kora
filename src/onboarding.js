// Erster Start: Willkommen → Name → Tagesziel → So funktioniert's → Fertig.
// Erscheint, solange noch kein Name gespeichert ist.
import { koraImg } from './kora.js';
import { esc } from './util.js';
import { INTERESTS } from './offers.js';
import { presetAvatar } from './profiles.js';
import { takenNames } from './account.js';

export const PRESET_NAMES = ['Jesse', 'Hanna', 'Laurin', 'Uli', 'Alina', 'Charly', 'Rebecca', 'Henna', 'Maggie', 'Luna', 'Elli'];

export const GOALS = [
  { points: 60, title: 'Entspannt', text: 'Ein paar kleine Quests am Tag' },
  { points: 100, title: 'Normal', text: 'Eine gute Mischung – empfohlen', recommended: true },
  { points: 150, title: 'Ehrgeizig', text: 'Für Tage voller Energie' },
];

const STEPS = 6;

// Zwischenstand, bis alles bestätigt ist
export const ob = { step: 0, name: '', custom: false, goal: 100, interests: [], editing: false, claim: null, busy: false, err: '', secret: '' };

export function resetOnboarding(state, startStep = 0) {
  shownStep = -1;
  ob.step = startStep;
  ob.editing = startStep > 0;
  ob.interests = [...(state.interests || [])];
  ob.name = state.name || '';
  ob.custom = Boolean(state.name && !PRESET_NAMES.includes(state.name));
  ob.goal = state.dailyGoal || 100;
  ob.claim = null;
  ob.busy = false;
  ob.err = '';
  ob.secret = '';
}

function isStandalone() {
  return window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;
}

function isIos() {
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function dots() {
  return `<div class="ob-dots" aria-hidden="true">${Array.from(
    { length: STEPS },
    (_, i) => `<span class="${i === ob.step ? 'is-on' : i < ob.step ? 'is-done' : ''}"></span>`
  ).join('')}</div>`;
}

// Nur beim Schrittwechsel einblenden – nicht bei jedem Antippen
let shownStep = -1;
function frame({ mood, size = 150, title, text, body = '', primary, primaryDisabled = false, back = true }) {
  const fresh = ob.step !== shownStep;
  shownStep = ob.step;
  return `
    <section class="ob${fresh ? '' : ' is-still'}">
      <div class="ob-top">
        ${back && ob.step > 0 ? '<button class="ob-back" data-ob="back" aria-label="Zurück">‹ Zurück</button>' : '<span></span>'}
        ${dots()}
        <span></span>
      </div>
      <div class="ob-kora">${koraImg(mood, size)}</div>
      <h1 class="ob-title">${title}</h1>
      ${text ? `<p class="ob-text">${text}</p>` : ''}
      <div class="ob-body">${body}</div>
      <button class="ob-next" data-ob="next" ${primaryDisabled ? 'disabled' : ''}>${primary}</button>
    </section>`;
}

function welcome() {
  const hint =
    isIos() && !isStandalone()
      ? `<div class="ob-hint">
          <strong>📲 Tipp zuerst:</strong> Füge die App zum Home-Bildschirm hinzu
          (Teilen <span class="ob-share">⬆︎</span> → „Zum Home-Bildschirm“) und öffne sie dann über das Kora-Icon.
          Sonst bleiben deine Punkte nur hier in Safari.
        </div>`
      : '';
  return frame({
    mood: 'jump',
    size: 190,
    title: 'Willkommen!',
    text: 'Ich bin <strong>Kora</strong>, ein Quokka aus Australien 🌿<br>Zusammen machen wir aus deinem Alltag ein Spiel: Quests erledigen, Punkte sammeln, aufleveln.',
    body: hint,
    primary: 'Los geht’s',
    back: false,
  });
}

// 🔒 Profil gehört schon einem anderen Handy → Code eingeben
function claimStep() {
  const n = esc(ob.name.trim());
  const err = ob.err ? `<p class="acc-err">${esc(ob.err)}</p>` : '';
  if (ob.claim.status === 'needpass')
    return frame({
      mood: 'love',
      title: `Willkommen zurück, ${n}!`,
      text: 'Dein Profil wurde für dich freigegeben. Gib das Gruppen-Passwort ein (das vom Kapselautomaten), dann hole ich deinen alten Stand.',
      body: `<input class="ob-input" data-ob-secret type="password" autocomplete="off" placeholder="Gruppen-Passwort" value="${esc(ob.secret)}" />
        ${err}<button class="ob-alt" data-ob="claim-skip">Ohne alten Stand weiter</button>`,
      primary: ob.busy ? 'Moment …' : 'Stand holen',
      primaryDisabled: ob.busy,
    });
  return frame({
    mood: 'question',
    title: `Bist du ${n}?`,
    text: `🔗 „${n}“ ist schon auf einem anderen Gerät. Gib deinen Code ein – dann ist dieses Gerät verbunden und du hast überall denselben Stand.`,
    body: `<input class="ob-input" data-ob-secret type="text" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="wort-wort-wort-wort" value="${esc(ob.secret)}" />
      ${err}
      <p class="ob-small">Code verloren? Jesse kann dein Profil freigeben – danach einfach nochmal auswählen.</p>
      <button class="ob-alt" data-ob="claim-back">‹ Anderen Namen wählen</button>`,
    primary: ob.busy ? 'Moment …' : '🔗 Verbinden',
    primaryDisabled: ob.busy,
  });
}

function nameStep() {
  if (ob.claim) return claimStep();
  const taken = takenNames();
  const chips = PRESET_NAMES.map(
    (n) =>
      `<button class="ob-chip ${!ob.custom && ob.name === n ? 'is-on' : ''}${taken.has(n.toLowerCase()) ? ' is-taken' : ''}" data-ob="name" data-name="${n}">${presetAvatar(n) ? `<img class="ob-chip-img" src="${presetAvatar(n)}" alt="" />` : ''}${n}${taken.has(n.toLowerCase()) ? ' <span class="ob-lock">🔒</span>' : ''}</button>`
  ).join('');
  return frame({
    mood: 'question',
    title: 'Wie heißt du?',
    body: `
      <div class="ob-chips">
        ${chips}
        <button class="ob-chip ob-chip-add ${ob.custom ? 'is-on' : ''}" data-ob="custom">＋ Name hinzufügen</button>
      </div>
      ${
        ob.custom
          ? `<input class="ob-input" data-ob-name type="text" maxlength="20" autocomplete="given-name"
               placeholder="Dein Name" value="${esc(ob.name)}" />`
          : ''
      }`,
    text: taken.size ? 'Damit ich weiß, wen ich anfeuere 😊 <small class="ob-small">🔒 = schon auf einem Gerät – deins? Dann mit Code verbinden</small>' : 'Damit ich weiß, wen ich anfeuere 😊',
    primary: ob.busy ? 'Moment …' : ob.name.trim() ? `Weiter als ${esc(ob.name.trim())}` : 'Weiter',
    primaryDisabled: !ob.name.trim() || ob.busy,
  });
}

function interestStep() {
  // Erst die großen Bereiche, beim Antippen klappen die Unterkategorien auf
  const blocks = INTERESTS.map((i) => {
    const on = ob.interests.includes(i.id);
    const subs = on
      ? `<div class="ob-subs">${i.subs
          .map(([k, l]) => {
            const id = `${i.id}.${k}`;
            return `<button class="ob-chip ob-chip-sm ${ob.interests.includes(id) ? 'is-on' : ''}" data-ob="interest-sub" data-interest="${id}">${l}</button>`;
          })
          .join('')}</div>`
      : '';
    const n = ob.interests.filter((x) => x.startsWith(i.id + '.')).length;
    return `<div class="ob-int ${on ? 'is-on' : ''}">
        <button class="ob-int-main" data-ob="interest" data-interest="${i.id}" aria-expanded="${on}">
          <span>${i.label}</span><small>${on ? (n ? `${n} gewählt` : 'Was genau?') : ''}</small><i>${on ? '✓' : '+'}</i>
        </button>${subs}
      </div>`;
  }).join('');
  const n = INTERESTS.filter((i) => ob.interests.includes(i.id)).length;
  return frame({
    mood: 'wink',
    title: 'Was magst du?',
    text: 'Tipp an, was dich interessiert – dann sag mir, was genau. Daraus baue ich dir jeden Morgen deine persönlichen Angebote.',
    body: `<div class="ob-ints">${blocks}</div>`,
    primary: n ? `Weiter (${n} gewählt)` : 'Überspringen',
  });
}

function goalStep() {
  const options = GOALS.map(
    (g) => `
      <button class="ob-goal ${ob.goal === g.points ? 'is-on' : ''}" data-ob="goal" data-goal="${g.points}">
        <span class="ob-goal-pts">${g.points}</span>
        <span class="ob-goal-txt"><strong>${g.title}</strong>${g.text}</span>
      </button>`
  ).join('');
  return frame({
    mood: 'starry',
    title: `Dein Tagesziel, ${esc(ob.name.trim())}`,
    text: 'So viele Punkte füllen jeden Tag deinen Kreis. Du kannst das später ändern.',
    body: `<div class="ob-goals">${options}</div>`,
    primary: ob.editing ? 'Speichern' : 'Weiter',
  });
}

function howStep() {
  const items = [
    ['🎯', 'Quests erledigen', 'Sport, Struktur, Leben & Gesundheit – jede Quest bringt Punkte. Vertippt? Einfach zurücknehmen.'],
    ['⭕', 'Kreis füllen', `Jeden Tag ${ob.goal} Punkte – um Mitternacht startet ein neuer Kreis.`],
    ['✦', 'Daily Offer', 'Jeden Morgen stelle ich dir drei Überraschungs-Angebote zusammen. Nimm an, was dich reizt.'],
    ['⭐', 'Level', 'Alle Punkte zählen für immer. Je höher, desto länger dauert der nächste Aufstieg.'],
    ['🏆', 'Rang', 'Zählt nur die letzten 30 Tage – dranbleiben lohnt sich!'],
  ]
    .map(
      ([icon, title, text]) => `
      <li class="ob-how">
        <span class="ob-how-icon">${icon}</span>
        <span><strong>${title}</strong>${text}</span>
      </li>`
    )
    .join('');
  return frame({
    mood: 'neutral',
    size: 120,
    title: 'So funktioniert’s',
    body: `<ul class="ob-hows">${items}</ul>`,
    primary: 'Verstanden',
  });
}

function doneStep() {
  return frame({
    mood: 'love',
    size: 170,
    title: `Schön, dich kennenzulernen, ${esc(ob.name.trim())}!`,
    text: 'Tipp mich jederzeit an, wenn du reden willst oder eine Idee brauchst. Ich freu mich auf uns 💛',
    primary: 'App starten 🚀',
  });
}

export function onboardingView() {
  return [welcome, nameStep, interestStep, goalStep, howStep, doneStep][ob.step]();
}

export const ONBOARDING_LAST = STEPS - 1;
export const EDIT_LAST = 3; // beim Ändern: Name → Interessen → Ziel → speichern
