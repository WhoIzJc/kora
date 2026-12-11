// Gespräche mit Kora.
//
// Jeder Dialog-Schritt hat:
//   mood:    welches Kora-Bild (Text oder Funktion)
//   text:    was Kora sagt (Text oder Funktion(state))
//   options: Antwort-Knöpfe – jede Antwort kann:
//              next:  zum nächsten Schritt springen (Name oder Funktion(state))
//              go:    eine Seite öffnen (z. B. '#/sport') und den Dialog schließen
//              close: Dialog schließen
//              set:   etwas speichern, Funktion(state)
import { allTasks, taskFull, variantState, taskActive } from './tasks.js';
import { todayPoints, entriesToday, dayKey } from './store.js';
import { esc } from './util.js';
import { profileFor, PROFILE_DIALOGS } from './profiles.js';
import { pendingSpecial } from './kora.js';

// Zufällig wählen, aber nie zweimal hintereinander dasselbe
const lastPick = new Map();
const rnd = (list) => {
  const options = list.length > 1 ? list.filter((x) => x !== lastPick.get(list)) : list;
  const choice = options[Math.floor(Math.random() * options.length)];
  lastPick.set(list, choice);
  return choice;
};
const setMood = (value) => (state) => {
  state.moodLog[dayKey()] = value;
};
// Nach dem Erklären: beim ersten Mal weiter mit der Vorstellung, sonst zurück ins Menü
const backFromExplain = (state) => (state.koraMet ? 'menu' : 'intro3');

// Eine Quest vorschlagen, die heute noch geht
let lastIdea = null;
function questIdea(state) {
  const today = entriesToday(state);
  let open = allTasks().filter((t) => !t.journal && taskActive(state, t) && !taskFull(t, today));
  if (!open.length) return null;
  if (open.length > 1) open = open.filter((t) => t.id !== lastIdea);
  const t = open[Math.floor(Math.random() * open.length)];
  lastIdea = t.id;
  const best = Math.max(...t.variants.map((_, i) => (variantState(t, i, today).disabled ? 0 : variantState(t, i, today).points)));
  return { task: t, points: best };
}

const QUOKKA_FACTS = [
  { mood: 'starry', text: 'Quokkas leben vor allem auf Rottnest Island vor Perth in Westaustralien. Traumhaft da! 🏝️' },
  { mood: 'grumpy', text: 'Rottnest heißt „Rattennest“ – ein holländischer Seefahrer hielt uns für große Ratten. Frechheit! 😤' },
  { mood: 'love', text: 'Wir sind Beuteltiere, wie Kängurus. Unsere Babys heißen Joeys und wachsen im Beutel auf.' },
  { mood: 'cheer', text: 'Wegen unseres Lächelns nennt man uns „das glücklichste Tier der Welt“. Stimmt ja auch 😄' },
  { mood: 'surprised', text: 'Wir können ziemlich lange ohne zu trinken auskommen – viel Wasser holen wir uns aus Pflanzen.' },
  { mood: 'question', text: 'Bitte nie Quokkas füttern oder anfassen – auf Rottnest ist das sogar verboten. Selfies aus der Ferne sind okay 📸' },
];

const MOTIVATION = [
  'Jeder Punkt heute ist ein Punkt mehr als gestern!',
  'Du musst nicht perfekt sein – nur dranbleiben.',
  'Kleine Quests, große Wirkung 🌱',
  'Auch ich hab mal ganz klein angefangen – als winziges Joey im Beutel!',
  'Heute ein bisschen besser als gestern. Mehr braucht’s nicht.',
  'Dein zukünftiges Ich wird dir für heute danken 💛',
];

const MENU_GREETINGS = ['Na, worüber wollen wir reden?', 'Hi du! Was gibt’s?', 'Ich bin ganz Ohr! 👂'];
const HYPE_MOODS = ['jump', 'cheer', 'starry'];

export const DIALOGS = {
  // Persönliche Dialoge (Begrüßungen, Insider …) aus profiles.js
  ...PROFILE_DIALOGS,

  // Einmalige Nachricht (z. B. ein Gruß) – siehe specials in profiles.js
  special: {
    prepare: (state, ctx) => {
      ctx.s = pendingSpecial(state);
    },
    mood: (state, ctx) => ctx.s?.mood || 'love',
    text: (state, ctx) => ctx.s?.text || 'Hmm, ich hab’s vergessen … 🙈',
    options: (state, ctx) => [
      {
        label: ctx.s?.button || 'Okay',
        set: (s) => {
          if (ctx.s) s.seenSpecials.push(ctx.s.id);
        },
        close: true,
      },
    ],
  },

  // ---------- Erste Begegnung ----------
  intro1: {
    mood: 'cheer',
    text: 'Hi! Ich bin Kora 🌿 Ein Quokka aus Australien – angeblich das glücklichste Tier der Welt.',
    options: [
      { label: 'Hallo Kora! 👋', next: 'intro2' },
      { label: 'Was ist ein Quokka?', next: 'introFact' },
    ],
  },
  introFact: {
    mood: 'wink',
    text: 'Ein kleines Beuteltier, ungefähr so groß wie eine Katze – verwandt mit Kängurus. Und wir lächeln immer 😄',
    options: [{ label: 'Süß! Und jetzt?', next: 'intro2' }],
  },
  intro2: {
    mood: 'starry',
    text: 'Ich begleite dich ab jetzt! Für jede Quest gibt’s Punkte. Jeden Tag füllen wir zusammen deinen Kreis – und du steigst im Level auf.',
    options: [
      { label: 'Klingt gut!', next: 'intro3' },
      { label: 'Wie genau funktioniert das?', next: 'explain1' },
    ],
  },
  intro3: {
    mood: 'love',
    text: 'Tipp mich einfach an, wenn du reden willst. Ich freu mich auf uns! 💛',
    options: [
      {
        label: 'Los geht’s!',
        set: (state) => {
          state.koraMet = true;
        },
        next: 'checkin',
      },
    ],
  },

  // ---------- Soziales: beim ersten Öffnen ----------
  socialAsk: {
    mood: 'question',
    text: 'Bevor’s losgeht: Hast du auch Lust, Social Media zu machen? Stories, TikToks, Posts – dafür gäbe es dann auch Punkte.',
    options: [
      { label: '📱 Ja, ich poste gern', set: (s) => { s.socialMedia = true; }, next: 'socialYes' },
      { label: '🤝 Nein, lieber im echten Leben', set: (s) => { s.socialMedia = false; }, next: 'socialNo' },
    ],
  },
  socialYes: {
    mood: 'jump',
    text: 'Yay, ein Creator! 🎬 Ich hab dir Stories, TikToks und Posts dazugelegt – lange TikToks bringen am meisten. Und die echten Leute vergessen wir trotzdem nicht 😉',
    options: [{ label: 'Los geht’s!', close: true }],
  },
  socialNo: {
    mood: 'love',
    text: 'Find ich super! Hier geht’s dann um echte Menschen: Komplimente, alte Freunde anschreiben, Treffen. Du kannst das jederzeit unten auf der Seite ändern.',
    options: [{ label: 'Alles klar!', close: true }],
  },

  // ---------- Daily Offer ----------
  offerInfo: {
    mood: 'starry',
    text: 'Ich bin dein Game Director! 🎬 Jeden Morgen stelle ich dir drei Angebote zusammen – passend zu deinen Interessen, zu dem, was liegen geblieben ist, und zu deiner Stimmung.',
    options: [
      { label: 'Und woher weißt du, was ich mag?', next: 'offerInfo2' },
      { label: '🎯 Interessen ändern', action: 'edit-interests' },
      { label: 'Cool, danke!', close: true },
    ],
  },
  offerInfo2: {
    mood: 'wink',
    text: 'Ich merke mir, was du annimmst und was du wegwürfelst. Je öfter du spielst, desto besser passen meine Angebote. Und keine Sorge: Alles bleibt auf deinem Handy 🤫',
    options: [
      { label: '🎯 Interessen ändern', action: 'edit-interests' },
      { label: 'Verstanden!', close: true },
    ],
  },

  // ---------- Täglicher Check-in ----------
  checkin: {
    mood: 'neutral',
    text: (state) => (state.name ? `Wie geht’s dir heute, ${esc(state.name)}?` : 'Wie geht’s dir heute?'),
    options: [
      { label: '😄 Super', set: setMood('super'), next: 'moodSuper' },
      { label: '🙂 Ganz okay', set: setMood('okay'), next: 'moodOkay' },
      { label: '😔 Nicht so gut', set: setMood('schlecht'), next: 'moodBad' },
      { label: '😴 Müde', set: setMood('muede'), next: 'moodTired' },
    ],
  },
  moodSuper: {
    mood: 'jump',
    text: 'Yay! Das freut mich riesig! Lass uns die Energie nutzen – wie wär’s mit Muskelversagen bei den Liegestützen? 💪',
    options: [
      { label: 'Ab zum Sport!', go: '#/sport' },
      { label: 'Später', close: true },
    ],
  },
  moodOkay: {
    mood: 'calm',
    text: 'Okay ist völlig okay. Kleine Schritte zählen auch – eine Quest reicht für den Anfang.',
    options: [
      { label: 'Gib mir eine Idee', next: 'idea' },
      { label: 'Danke, Kora', close: true },
    ],
  },
  moodBad: {
    mood: 'sad',
    text: 'Oh nein … das tut mir leid. Willst du aufschreiben, was los ist? Manchmal hilft das schon ein bisschen.',
    options: [
      { label: '📓 Ja, ins Journal', go: '#/journal' },
      { label: 'Lieber was Kleines tun', next: 'idea' },
      { label: 'Einfach kuscheln', next: 'hug' },
    ],
  },
  hug: {
    mood: 'love',
    text: '*kuschel* 🤎 Du musst heute nicht alles schaffen. Ich bin da.',
    options: [{ label: 'Danke 🤎', close: true }],
  },
  moodTired: {
    mood: 'sleepy',
    text: 'Kenn ich … *gähn* Heute zählt jede Kleinigkeit: Medikamente, Früchte essen, ein Glas Wasser.',
    options: [
      { label: 'Zu Leben & Gesundheit', go: '#/leben' },
      { label: 'Okay', close: true },
    ],
  },

  // ---------- Menü (Kora antippen) ----------
  menu: {
    mood: () => (new Date().getHours() >= 23 ? 'sleepy' : 'neutral'),
    text: (state) => (state.koraFriend && Math.random() < 0.4 ? 'Hiii, meine Quokka-Freundin! 💕 Was gibt’s?' : rnd(MENU_GREETINGS)),
    options: (state) => [
      { label: 'Wie geht’s dir, Kora?', next: 'koraFeel' },
      ...(profileFor(state)?.menu || []),
      { label: '💡 Gib mir eine Quest-Idee', next: 'idea' },
      { label: '🔥 Motivier mich!', next: 'motivate' },
      ...(state.moodLog[dayKey()] ? [] : [{ label: 'Ich erzähl dir, wie’s mir geht', next: 'checkin' }]),
      { label: 'Wie funktionieren Punkte & Rang?', next: 'explain1' },
      { label: '🐾 Erzähl was über Quokkas', next: 'fact' },
      { label: 'Tschüss!', next: 'bye' },
    ],
  },
  koraFeel: {
    mood: (state) => {
      const p = todayPoints(state);
      return p >= state.dailyGoal ? 'starry' : p > 0 ? 'cheer' : 'question';
    },
    text: (state) => {
      const p = todayPoints(state);
      if (p >= state.dailyGoal) return 'Fantastisch – du hast heute dein Tagesziel geschafft! ✨';
      if (p > 0) return `Super! Du hast heute schon ${p} Punkte gesammelt – das macht mich glücklich.`;
      return 'Ganz gut … aber mir ist ein bisschen langweilig. Machen wir eine Quest?';
    },
    options: [
      { label: '💡 Gib mir eine Idee', next: 'idea' },
      { label: 'Zurück', next: 'menu' },
    ],
  },
  idea: {
    mood: (state, ctx) => (ctx.idea ? 'starry' : 'love'),
    // Der Vorschlag wird beim Öffnen einmal gewürfelt und gemerkt
    prepare: (state, ctx) => {
      ctx.idea = questIdea(state);
    },
    text: (state, ctx) => {
      if (!ctx.idea) return 'Du hast heute wirklich alles gemacht. Wow, ich bin sprachlos! 🤩';
      const { task, points } = ctx.idea;
      return `Wie wär’s mit: ${esc(task.icon)} <strong>${esc(task.name)}</strong>? Bringt bis zu +${points} Punkte.`;
    },
    options: (state, ctx) =>
      ctx.idea
        ? [
            { label: 'Mach ich!', go: `#/${ctx.idea.task.cat}` },
            { label: '🎲 Andere Idee', next: 'idea' },
            { label: 'Zurück', next: 'menu' },
          ]
        : [{ label: 'Hehe 😎', close: true }],
  },
  motivate: {
    mood: () => rnd(HYPE_MOODS),
    text: () => rnd(MOTIVATION),
    options: [
      { label: 'Noch einer!', next: 'motivate' },
      { label: 'Danke, Kora!', close: true },
    ],
  },
  explain1: {
    mood: 'neutral',
    text: 'Der Kreis zeigt deine Punkte von heute – 100 sind dein Tagesziel. Alle Punkte zusammen ergeben dein Level.',
    options: [{ label: 'Und der Rang?', next: 'explain2' }],
  },
  explain2: {
    mood: 'calm',
    text: 'Der Rang zählt nur die letzten 30 Tage. Wer dranbleibt, steigt auf – wer pausiert, rutscht langsam ab. Die Stats im Profil wachsen dagegen für immer.',
    options: [{ label: 'Verstanden!', next: backFromExplain }],
  },
  fact: {
    prepare: (state, ctx) => {
      ctx.fact = rnd(QUOKKA_FACTS);
    },
    mood: (state, ctx) => ctx.fact.mood,
    text: (state, ctx) => ctx.fact.text,
    options: [
      { label: 'Noch ein Fakt!', next: 'fact' },
      { label: 'Zurück', next: 'menu' },
    ],
  },
  bye: {
    mood: 'wink',
    text: 'Bis später! Ich bin hier, wenn du mich brauchst 😉',
    options: [{ label: '👋', close: true }],
  },
};
