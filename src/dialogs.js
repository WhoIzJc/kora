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
import { esc, hash } from './util.js';
import { WYR, FORTUNES, COMPLIMENTS, STORIES } from './content-fun.js';
import { profileFor, PROFILE_DIALOGS } from './profiles.js';
import { pendingSpecial } from './kora.js';
import { NAMES, crewFact } from './group.js';
import { RELAY_DIALOGS } from './relay.js';
import { WEATHER_DIALOGS, weatherOff } from './weather.js';
import { MISSION_DIALOGS } from './missions.js';
import { grantKoraBadge } from './shop.js';
import { MJ_DIALOGS, mjActive } from './minijesse.js';
import { NY_DIALOGS, resMenuShown, resYear, resItems, nyPhase } from './newyear.js';
import { FACTS, MOTIVATION, JOKES, RIDDLES, questionFor, qotdToday, answerQuestion, nextChat, freshChats, QUESTIONS } from './content.js';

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

const QUOKKA_FACTS = FACTS;

// ---------- Frage des Tages / Gespräche / Witze (Zustand während eines Dialogs) ----------
let lastAnswer = null;
let chatRun = null; // { chat, step, reply }
let joke = null;
let riddle = null;
const askedToday = (state) => Object.keys(state.qotd || {}).filter((k) => k.startsWith(dayKey())).length;
const markChat = (s) => {
  if (chatRun && !s.chatsSeen.includes(chatRun.chat.id)) s.chatsSeen.push(chatRun.chat.id);
};
// 🎲 Zeitvertreib: Würdest du eher …? / Gute-Nacht-Geschichte (Zustand während des Dialogs)
let wyrNow = null;
let wyrChoice = 0;
let storyRun = null; // { story, page }
let compliment = null;
// 🥠 Ein Glückskeks pro Tag – immer derselbe für dich an diesem Tag
const fortuneToday = (state) => state.fortune?.day === dayKey();
const fortuneHtml = (state) => {
  const i = state.fortune?.i ?? 0;
  const h = hash(`${dayKey()}-${state.name || ''}-luck`);
  const nums = [];
  for (let k = 0; nums.length < 3; k++) {
    const n = 1 + (hash(`${h}-${k}`) % 49);
    if (!nums.includes(n)) nums.push(n);
  }
  nums.sort((a, b) => a - b);
  return `🥠 <em>„${esc(FORTUNES[i % FORTUNES.length])}“</em><br /><small>Glückszahlen: ${nums.join(' · ')}</small>`;
};
const dayTime = () => {
  const h = new Date().getHours();
  return h >= 7 && h < 16;
};
const nightTime = () => {
  const h = new Date().getHours();
  return h >= 20 || h < 5;
};
const CHAT_ENDS = ['Schön, mit dir zu quatschen 💛', 'Danke fürs Zuhören! 🥹', 'Das war nett. Bis gleich 😊', 'Ich mag unsere Gespräche 💛'];

const MENU_GREETINGS =['Na, worüber wollen wir reden?', 'Hi du! Was gibt’s?', 'Ich bin ganz Ohr! 👂'];
const HYPE_MOODS = ['jump', 'cheer', 'starry'];
let groans = 0; // „Oh Kora …“ hintereinander
const nightOwl = () => { const h = new Date().getHours(); return h >= 2 && h < 5; };

export const DIALOGS = {
  ...MJ_DIALOGS,
  // 🍓 Koras Dankeschön nach der Erdbeer-Mission
  spaceThanks: {
    mood: 'love',
    text: (state) =>
      `Danke nochmal, ${esc((state.name || '').trim() || 'du')}, dass du meine Erdbeeren zurückgeholt hast! 🍓 Hier noch ein kleines Dankeschön … ich hoffe, das ist genug für deine riesen Hilfe … 🥺<br /><br /><strong>🛸 Abzeichen „Koras Raumschiff“</strong><br /><strong>🏆 Erfolg „Koras Weltraum-Held“ · +400 🪙</strong>`,
    options: [
      {
        label: 'Danke, Kora! 💛',
        set: (s) => {
          s.spaceThanks = true;
          grantKoraBadge(s, 'koraship');
        },
        close: true,
      },
    ],
  },

  // Persönliche Dialoge (Begrüßungen, Insider …) aus profiles.js
  ...PROFILE_DIALOGS,

  // Nachrichten ausrichten (relay.js)
  ...RELAY_DIALOGS,

  // 🎯 Vorsätze + Monats-Check (newyear.js)
  ...NY_DIALOGS,
  ...WEATHER_DIALOGS,
  ...MISSION_DIALOGS,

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
        // Spezial-Nachricht kann direkt in einen Dialog weiterführen (z. B. eine Frage, die Kora gleich stellt)
        ...(ctx.s?.next ? { next: ctx.s.next } : { close: true }),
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
      { label: '🧘 Zusammen durchatmen', action: 'breathe' },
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
    prepare: (state, ctx) => {
      groans = 0;
      ctx.potato = Math.random() < 1 / 12;
    },
    mood: () => (new Date().getHours() >= 23 ? 'sleepy' : 'neutral'),
    text: (state) => (state.koraFriend && Math.random() < 0.4 ? 'Hiii, meine Quokka-Freundin! 💕 Was gibt’s?' : rnd(MENU_GREETINGS)),
    options: (state, ctx) => [
      { label: 'Wie geht’s dir, Kora?', next: () => (nightOwl() ? 'nightFeel' : 'koraFeel') },
      ...(mjActive(state) ? [{ label: '🧑 Mit Jesse reden', next: 'mj' }] : []),
      ...(profileFor(state)?.menu || []),
      ...(NAMES[(state.name || '').trim().toLowerCase()] ? [{ label: '👥 Erzähl was über die Crew', next: 'crewFact' }] : []),
      { label: '💌 Jemandem was ausrichten', set: (s) => { s.relayIntro = true; }, next: 'relay' },
      { label: '📨 Jemandem eine Mission geben', next: 'mission' },
      ...(qotdToday(state) ? [] : [{ label: '❓ Frage des Tages', next: 'qotd' }]),
      { label: `💬 Erzähl mir was${freshChats(state) ? ' ✨' : ''}`, set: () => { chatRun = null; }, next: 'chat' },
      ...(weatherOff(state) ? [] : [{ label: '🌦️ Wie ist das Wetter?', next: 'weather' }]),
      { label: '💡 Gib mir eine Quest-Idee', next: 'idea' },
      { label: '🔥 Motivier mich!', next: 'motivate' },
      ...(state.moodLog[dayKey()] ? [] : [{ label: 'Ich erzähl dir, wie’s mir geht', next: 'checkin' }]),
      ...(nyPhase() ? [{ label: nyPhase() === 'eve' ? '🎆 Silvester-Feuerwerk!' : '🎆 Neujahrs-Feuerwerk!', action: 'nyShow' }] : []),
      { label: '🎲 Lass uns was machen', next: 'fun' },
      ...(resMenuShown(state) ? [{ label: `🎯 Meine Vorsätze ${resYear()}`, next: resItems(state).length ? 'resList' : 'resAsk' }] : []),
      { label: '🧘 Kurz durchatmen', action: 'breathe' },
      ...(ctx.potato ? [{ label: '🥔 Kora … bist du eigentlich eine Kartoffel?', next: 'potato' }] : []),
      { label: 'Wie funktionieren Punkte & Rang?', next: 'explain1' },
      { label: '🧭 Zeig mir nochmal die App', action: 'tutorial' },
      { label: 'Tschüss!', next: 'bye' },
    ],
  },
  crewFact: {
    mood: () => rnd(['wink', 'starry', 'cheer']),
    text: (state) => crewFact(state.name),
    options: [
      { label: '👥 Noch was!', next: 'crewFact' },
      { label: 'Zurück', next: 'menu' },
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
      { label: 'Zurück', next: 'fun' },
    ],
  },

  // ---------- Frage des Tages ----------
  qotd: {
    prepare: (state, ctx) => {
      ctx.n = askedToday(state);
      ctx.q = questionFor(state, ctx.n);
    },
    mood: 'question',
    text: (state, ctx) => `<small>${ctx.n ? '🎲 Noch eine Frage' : '❓ Frage des Tages'}</small><br />${esc(ctx.q.text)}`,
    options: (state, ctx) => [
      ...ctx.q.options.map((o, i) => ({
        label: o.l,
        set: (s) => {
          lastAnswer = answerQuestion(s, ctx.q, i);
        },
        next: 'qotdReply',
      })),
      { label: 'Später', close: true },
    ],
  },
  qotdReply: {
    mood: () => lastAnswer?.m || rnd(['cheer', 'love', 'wink', 'starry']),
    text: () => esc(lastAnswer?.r || 'Danke, dass du’s mir erzählt hast 💛'),
    options: (state) => [
      ...(askedToday(state) < 3 ? [{ label: '🎲 Noch eine Frage', next: 'qotd' }] : []),
      { label: '💬 Erzähl du mal was', set: () => { chatRun = null; }, next: 'chat' },
      { label: 'Danke, Kora! 👋', close: true },
    ],
  },

  // ---------- Gespräche (werden über die Zeit freigeschaltet) ----------
  chat: {
    prepare: (state) => {
      if (!chatRun) chatRun = { chat: nextChat(state), step: 0, reply: null };
    },
    mood: () => (chatRun.reply ? chatRun.reply.m || 'cheer' : chatRun.chat.steps[chatRun.step].m),
    text: () => esc(chatRun.reply ? chatRun.reply.a : chatRun.chat.steps[chatRun.step].t),
    options: () => {
      const last = chatRun.step >= chatRun.chat.steps.length - 1;
      if (chatRun.reply) {
        return last
          ? [
              { label: '💬 Erzähl noch was', set: (s) => { markChat(s); chatRun = null; }, next: 'chat' },
              { label: '💛', set: (s) => { markChat(s); chatRun = null; }, close: true },
            ]
          : [{ label: 'Weiter', set: () => { chatRun.reply = null; chatRun.step++; }, next: 'chat' }];
      }
      return chatRun.chat.steps[chatRun.step].o.map((raw) => {
        const o = typeof raw === 'string' ? { l: raw } : raw;
        return {
          label: o.l,
          set: (s) => {
            markChat(s);
            if (o.a) chatRun.reply = o;
            else chatRun.step++;
          },
          next: () => (chatRun.reply || chatRun.step < chatRun.chat.steps.length ? 'chat' : 'chatEnd'),
        };
      });
    },
  },
  chatEnd: {
    prepare: () => {
      chatRun = null;
    },
    mood: () => rnd(['love', 'cheer', 'wink']),
    text: () => rnd(CHAT_ENDS),
    options: (state) => [
      { label: `💬 Erzähl noch was${freshChats(state) ? ' ✨' : ''}`, set: () => { chatRun = null; }, next: 'chat' },
      { label: 'Zurück', next: 'menu' },
      { label: '👋', close: true },
    ],
  },

  // ---------- Witze & Rätsel ----------
  joke: {
    prepare: () => {
      joke = rnd(JOKES);
    },
    mood: 'wink',
    text: () => esc(joke.q),
    options: [{ label: 'Keine Ahnung 🤔', next: 'jokeA' }, { label: 'Sag schon!', next: 'jokeA' }],
  },
  jokeA: {
    mood: () => rnd(['jump', 'cheer', 'starry']),
    text: () => esc(joke.a),
    options: [
      { label: '😂 Noch einer!', next: 'joke' },
      { label: '🙄 Oh Kora …', next: 'jokeGroan' },
      { label: 'Zurück', next: 'fun' },
    ],
  },
  jokeGroan: {
    prepare: (state, ctx) => {
      groans++;
      ctx.done = groans >= 3;
    },
    mood: (state, ctx) => (ctx.done ? 'stand' : 'grumpy'),
    text: (state, ctx) =>
      ctx.done
        ? 'Na GUT. Du willst es ja nicht anders. Ich erzähl dir jetzt … den schlechtesten Witz der Welt. Bist du bereit? 😈'
        : rnd(['Hey! Der war gut! 😤', 'Ich hab den drei Tage geübt! 😤', 'Pfff. Pip hat gelacht 😤']),
    options: (state, ctx) =>
      ctx.done
        ? [{ label: 'Oh nein … ja', next: 'worstJoke' }]
        : [{ label: 'Na gut, noch einer', next: 'joke' }, { label: 'Zurück', next: 'fun' }],
  },
  worstJoke: {
    prepare: () => {
      groans = 0;
    },
    mood: 'wink',
    text: 'Was ist braun, klebrig und läuft durch die Wüste?<br /><br /><strong>Ein Karamel.</strong> 🐪<br /><br /><small>… ich geh mich jetzt schämen.</small>',
    options: [
      { label: '😂 Okay, DER war gut', secret: 'groan', next: 'worstJoke2' },
      { label: '🙄 Oh Kora …', secret: 'groan', next: 'worstJoke2' },
    ],
  },
  worstJoke2: {
    mood: 'jump',
    text: 'HA! Hab ich dich! Das war der Plan, von Anfang an 😎 Hier, ein paar Tokens fürs Durchhalten.',
    options: [{ label: 'Zurück', next: 'fun' }, { label: '👋', close: true }],
  },

  // ---------- Kleine Geheimnisse (secrets.js) ----------
  potato: {
    mood: 'surprised',
    text: '… WER hat dir das erzählt?! 😳',
    options: [{ label: 'Also ja?!', next: 'potato2' }, { label: 'Nur so ein Gefühl', next: 'potato2' }],
  },
  potato2: {
    mood: 'calm',
    text: 'Okay. Ich gesteh’s. In der Quokka-Schule hab ich im Theaterstück eine Kartoffel gespielt. Ich hatte keinen Text. Ich war trotzdem die BESTE Kartoffel 🥔✨',
    options: [{ label: '👏 Standing Ovations', secret: 'potato', next: 'potato3' }],
  },
  potato3: {
    mood: 'love',
    text: 'Danke 🥹 Das bleibt unter uns. Kartoffel-Ehrenwort.',
    options: [{ label: '🥔🤝', close: true }],
  },
  nightFeel: {
    mood: 'sleepy',
    text: 'Psst … es ist mitten in der Nacht 🌙 Die ganze Welt schläft, nur wir zwei nicht. Das ist jetzt unser kleines Geheimnis.<br /><br />Aber dann bitte bald schlafen, okay? 😴',
    options: [
      { label: '🤫 Unser Geheimnis', secret: 'night', next: 'nightFeel2' },
      { label: 'Ich kann nicht schlafen', secret: 'night', next: 'nightFeel3' },
    ],
  },
  nightFeel2: {
    mood: 'love',
    text: 'Gute Nacht, du Nachteule 🦉💛',
    options: [{ label: '😴', close: true }],
  },
  nightFeel3: {
    mood: 'calm',
    text: 'Kenn ich. Versuch mal: Handy weg, viermal tief durch die Nase einatmen, langsam durch den Mund aus. Ich zähl Schäfchen für dich … 🐑 eins … 🐑 zwei …',
    options: [{ label: '🐑🐑🐑 💤', close: true }, { label: '🌙 Lieber eine Geschichte', next: 'story' }, { label: '🧘 Atemübung zum Einschlafen', action: 'breathe' }],
  },
  wish: {
    mood: 'starry',
    text: () => `Es ist ${new Date().toTimeString().slice(0, 5)}! 🌠 Schnell, Augen zu und wünsch dir was!`,
    options: [{ label: '✨ Gewünscht!', secret: 'wish', next: 'wish2' }],
  },
  wish2: {
    mood: 'love',
    text: 'Ich hab mir auch was gewünscht. Ich verrat nur so viel: Es hat mit dir zu tun 💛',
    options: [{ label: '🥹', close: true }],
  },
  koraBday: {
    mood: 'jump',
    text: 'Heute ist MEIN GEBURTSTAG! 🥹🎂 Ich werd … äh … Quokkas zählen nicht so genau. Jung! Ich werd jung!',
    options: [{ label: '🎵 Happy Birthday singen', secret: 'bday', next: 'koraBday2' }, { label: '🎁 Alles Gute, Kora!', secret: 'bday', next: 'koraBday2' }],
  },
  koraBday2: {
    mood: 'love',
    text: 'Das ist das schönste Geschenk. Okay, das zweitschönste. Das schönste wäre eine Erdbeere 🍓 Aber fast!',
    options: [{ label: '🎉', close: true }],
  },
  strawberryDay: {
    mood: 'starry',
    text: 'Heute ist Tag der Erdbeere! 🍓 Und ich hab eine Superkraft, von der niemand weiß …',
    options: [{ label: 'Zeig her!', secret: 'strawberry', action: 'rain' }],
  },
  riddle: {
    prepare: () => {
      riddle = rnd(RIDDLES);
    },
    mood: 'question',
    text: () => `🧩 ${esc(riddle.q)}`,
    options: [{ label: 'Ich glaub, ich weiß es!', next: 'riddleA' }, { label: 'Auflösung bitte', next: 'riddleA' }],
  },
  riddleA: {
    mood: 'starry',
    text: () => `Lösung: <strong>${esc(riddle.a)}</strong>`,
    options: [
      { label: '🧩 Noch ein Rätsel', next: 'riddle' },
      { label: 'Zurück', next: 'fun' },
    ],
  },

  // ---------- 🎲 Zeitvertreib ----------
  fun: {
    mood: () => rnd(['wink', 'cheer', 'jump']),
    text: () => rnd(['Worauf hast du Lust? 🎲', 'Zeitvertreib! Was machen wir?', 'Ich hab ganz viele Ideen 😄', 'Langeweile? Nicht mit mir! 🦘']),
    options: (state) => [
      { label: '🤔 Würdest du eher …?', next: 'wyr' },
      { label: `🥠 Glückskeks${fortuneToday(state) ? '' : ' ✨'}`, next: 'fortune' },
      { label: '😂 Erzähl einen Witz', next: 'joke' },
      { label: '🧩 Gib mir ein Rätsel', next: 'riddle' },
      { label: '🐾 Erzähl was über Quokkas', next: 'fact' },
      { label: '💐 Sag mir was Nettes', next: 'compliment' },
      { label: '🌙 Gute-Nacht-Geschichte', next: 'story' },
      { label: 'Zurück', next: 'menu' },
    ],
  },
  wyr: {
    prepare: () => {
      wyrNow = rnd(WYR);
    },
    mood: 'question',
    text: () => `🤔 Würdest du eher <strong>${esc(wyrNow.q)}</strong>`,
    options: () =>
      wyrNow.a.map((label, i) => ({
        label,
        set: (s) => {
          s.wyrCount = (s.wyrCount || 0) + 1;
        },
        next: () => {
          wyrChoice = i;
          return 'wyrA';
        },
      })),
  },
  wyrA: {
    mood: () => rnd(['cheer', 'wink', 'starry', 'jump']),
    text: () => esc(wyrNow.r[wyrChoice]),
    options: [
      { label: '🤔 Noch eine!', next: 'wyr' },
      { label: 'Zurück', next: 'fun' },
    ],
  },
  fortune: {
    mood: (state) => (fortuneToday(state) ? 'wink' : 'starry'),
    text: (state) =>
      fortuneToday(state)
        ? `Deinen Keks für heute hast du schon geknackt:<br /><br />${fortuneHtml(state)}<br /><br /><small>Morgen gibt’s einen neuen 🥠</small>`
        : 'Ich hab hier einen Glückskeks für dich 🥠 Ganz frisch. Bereit?',
    options: (state) =>
      fortuneToday(state)
        ? [{ label: 'Zurück', next: 'fun' }, { label: '👋', close: true }]
        : [
            {
              label: '🥠 Knack!',
              set: (s) => {
                s.fortune = { day: dayKey(), i: hash(`${dayKey()}-${s.name || ''}`) % FORTUNES.length };
                s.fortunes = (s.fortunes || 0) + 1;
              },
              next: 'fortune2',
            },
          ],
  },
  fortune2: {
    mood: 'jump',
    text: (state) => fortuneHtml(state),
    options: [
      { label: '🍀 Danke, Keks!', next: 'fun' },
      { label: '👋', close: true },
    ],
  },
  compliment: {
    prepare: () => {
      compliment = rnd(COMPLIMENTS);
    },
    mood: () => rnd(['love', 'cheer', 'starry']),
    text: () => esc(compliment),
    options: [
      { label: '🥹 Noch eins', next: 'compliment' },
      { label: 'Danke, Kora 💛', close: true },
    ],
  },
  story: {
    prepare: (state) => {
      // Ungehörte zuerst – und nie zweimal dieselbe hintereinander
      const heard = new Set(state.storiesHeard || []);
      const last = storyRun?.story.id;
      const fresh = STORIES.filter((x) => !heard.has(x.id) && x.id !== last);
      const pool = fresh.length ? fresh : STORIES.filter((x) => x.id !== last);
      storyRun = { story: pool[Math.floor(Math.random() * pool.length)], page: 0 };
    },
    mood: () => (nightTime() ? 'sleepy' : 'wink'),
    text: () =>
      `${nightTime() ? 'Mach’s dir gemütlich … Decke bis zur Nase? 🌙' : dayTime() ? 'Eine Gute-Nacht-Geschichte am helllichten Tag? Na gut – Geschichten gehen immer 😄' : 'Zeit für eine Geschichte! Mach’s dir gemütlich 🛋️'}<br /><br />Heute erzähl ich dir: <strong>„${esc(storyRun.story.title)}“</strong>`,
    options: [
      { label: '📖 Ich hör zu', next: 'storyPage' },
      { label: 'Lieber eine andere', next: 'story' },
    ],
  },
  storyPage: {
    mood: () => storyRun.story.pages[storyRun.page].m,
    text: () => `<small>${esc(storyRun.story.title)} · ${storyRun.page + 1}/${storyRun.story.pages.length}</small><br />${esc(storyRun.story.pages[storyRun.page].t)}`,
    options: () =>
      storyRun.page < storyRun.story.pages.length - 1
        ? [
            {
              label: 'Weiter ›',
              next: () => {
                storyRun.page++;
                return 'storyPage';
              },
            },
          ]
        : [
            {
              label: nightTime() ? '💤 Gute Nacht, Kora' : '🥹 Schön, danke',
              set: (s) => {
                const list = Array.isArray(s.storiesHeard) ? s.storiesHeard : [];
                if (!list.includes(storyRun.story.id)) s.storiesHeard = [...list, storyRun.story.id];
              },
              close: true,
            },
            {
              label: '📖 Noch eine',
              set: (s) => {
                const list = Array.isArray(s.storiesHeard) ? s.storiesHeard : [];
                if (!list.includes(storyRun.story.id)) s.storiesHeard = [...list, storyRun.story.id];
              },
              next: 'story',
            },
          ],
  },

  bye: {
    mood: 'wink',
    text: 'Bis später! Ich bin hier, wenn du mich brauchst 😉',
    options: [{ label: '👋', close: true }],
  },
};
