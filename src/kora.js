// Kora – ein kleiner Quokka, der dich durch die App begleitet.
// Bilder liegen in public/kora/ (ausgeschnitten mit tools/kora-sprites.mjs).
import { todayPoints, entriesToday, dayKey } from './store.js';
import { esc } from './util.js';
import { profileFor, seasonSpecials, activeDays, toneOf } from './profiles.js';
import { specialToday, adventLine, flavorLine, memoryLine, qotdToday, freshChats } from './content.js';
import { weatherLine } from './weather.js';
import { eventKora } from './events.js';

// Einmalige Nachricht, die gerade fällig ist (z. B. Gruß von Jesse an Hanna)
export function pendingSpecial(state) {
  const days = activeDays(state);
  return [...(profileFor(state)?.specials || []), ...seasonSpecials(state)].find((s) => s.after <= days && !state.seenSpecials.includes(s.id)) || null;
}

// Gesichter:   neutral, cheer, starry, question, sad, surprised, wink, calm, grumpy, love
// Ganzkörper:  stand, jump, sleepy
export const FULL_BODY = ['stand', 'jump', 'sleepy'];

// Ganzkörper-Bild? (Event-Koras können aus einem Gesicht eine ganze Pose machen)
export function isFullBody(mood) {
  const ev = eventKora(mood);
  return ev ? ev.full : FULL_BODY.includes(mood);
}

export function koraImg(mood = 'neutral', size = 64) {
  const ev = eventKora(mood); // Weihnachten, Halloween, Ostern, Jahreszeiten … (events.js)
  const src = ev ? ev.src : `${import.meta.env.BASE_URL}kora/${mood}.webp`;
  const full = ev ? ev.full : FULL_BODY.includes(mood);
  return `<img class="kora-img ${full ? 'is-full' : ''}${ev ? ' is-event' : ''}${mood === 'stoned' ? ' is-stoned' : ''}" src="${src}" alt="" draggable="false" style="--size:${size}px" />`;
}

// Wählt einen Spruch – bleibt gleich, solange sich nichts ändert (kein Flackern)
export function pick(list, seed) {
  let h = 0;
  for (const ch of String(seed)) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return list[Math.abs(h) % list.length];
}

// „Stoned Kora“ – nur bei Profilen mit stoned: true (Laurin).
// An etwa jedem dritten Tag den ganzen Tag (bleibt über den Tag gleich), und immer ab 16:20 bis 17 Uhr.
const STONED_LINES = [
  'Alter … hast du schon mal deine Hände richtig angeguckt? 🌿',
  'Quests? Klar, gleich … erstmal kurz chillen 😮‍💨',
  'Mir fällt grad auf: Quokkas lächeln eigentlich immer. Krass, oder? 😶‍🌫️',
  'Hast du Snacks da? Ich frag für einen Freund … 🍪',
  'Bro … Punkte sind doch eigentlich auch nur Zahlen, oder? 🌀',
  'Ich hab dich lieb, Mann. So richtig. 🫶',
  'Wenn du jetzt Sport machst, mach ich mental mit 💨',
  'Was, wenn wir alle nur Quests in einem größeren Spiel sind? 🤯',
  'Ich hab vergessen, was ich sagen wollte … war aber wichtig 😌',
];
export function isStoned(state, now = new Date()) {
  if (!profileFor(state)?.stoned) return false;
  if (Number(state.stonedUntil) > now.getTime()) return true; // von Jesse ferngesteuert 😄
  if (now.getHours() === 16 && now.getMinutes() >= 20) return true;
  return pick([true, false, false], `${dayKey()}-bubatz`);
}
const stonedLine = (state, seed) => ({ mood: 'stoned', text: pick(STONED_LINES, seed) });

// Was Kora auf der Startseite sagt + welcher Dialog sich beim Antippen öffnet
export function koraHome(state) {
  const hour = new Date().getHours();
  const pts = todayPoints(state);
  const goal = state.dailyGoal;
  const seed = dayKey() + pts;
  const name = state.name ? esc(state.name) : '';
  const hey = name ? `Hey ${name}!` : 'Hey!';

  if (!state.koraMet) {
    return { mood: 'cheer', text: 'Hi! Ich bin Kora 🌿 Schön, dich kennenzulernen!', button: 'Hallo Kora!', dialog: 'intro1' };
  }
  // 🍓 Später: Kora bedankt sich nochmal für die Erdbeer-Mission
  if (state.spaceStory?.l3 && !state.spaceThanks && state.spaceThanksAt && Date.now() >= state.spaceThanksAt) {
    return { mood: 'love', text: `Ach so, ${name || 'du'} … warte mal kurz! 💛`, button: '🎁 Ja?', dialog: 'spaceThanks' };
  }
  if (pendingSpecial(state)) {
    return { mood: 'love', text: 'Psst … ich hab eine Nachricht für dich 💌', button: '💌 Nachricht lesen', dialog: 'special' };
  }
  // Neue Funktion: Kora richtet Nachrichten aus – stellt sie einmal vor
  if (!state.relayIntro) {
    return { mood: 'starry', text: 'Psst, ich kann was Neues: Ich überbringe jetzt Nachrichten an deine Freunde! 💌', button: '✨ Erzähl!', dialog: 'relayIntro' };
  }
  // Geheime Uhrzeiten (nur eine Minute lang)
  const clock = new Date().toTimeString().slice(0, 5);
  if (clock === '11:11' || clock === '22:22') {
    return { mood: 'starry', text: `${clock}! Weißt du, was das heißt? 🌠`, button: '🌠 Wünsch dir was!', dialog: 'wish' };
  }
  const TIMES = {
    '00:00': { mood: 'surprised', text: 'Mitternacht! Geisterstunde 👻 … ich hab keine Angst. Gar nicht. Überhaupt nicht.' },
    '12:34': { mood: 'starry', text: '12:34 – die Uhr zählt mit! Hast du’s auch gesehen? 🔢' },
    '13:37': { mood: 'wink', text: '13:37 – du bist heute voll leet 😎' },
    '15:15': { mood: 'cheer', text: 'Es ist 15:15. Perfekte Zeit für 15 Kniebeugen. Nur so ein Gedanke 🦵' },
    '21:21': { mood: 'calm', text: '21:21 – gleich ist Schlafenszeit. Hast du heute was Schönes erlebt? 🌙' },
  };
  if (TIMES[clock]) return TIMES[clock];
  // Persönliche Sprüche – an etwa jedem zweiten Tag/Punktestand
  // Sprüche dürfen an Bedingungen hängen (if) und ihren Text aus dem Spielstand bauen
  const lines = (profileFor(state)?.lines || []).filter((l) => !l.if || l.if(state));
  const line = lines.length && pick([true, false], seed + 'p') ? pick(lines, seed) : null;
  const personal = line && typeof line.text === 'function' ? { ...line, text: line.text(state) } : line;
  const stoned = isStoned(state) && !(hour >= 23 || hour < 5);
  if (pts >= goal) {
    if (stoned) return { mood: 'stoned', text: pick(['Kreis voll … Zeit für ’nen Bubatz zur Belohnung 😮‍💨', 'Tagesziel geschafft, Bro. Ich bin so stolz … und so entspannt 🌿'], seed) };
    return {
      mood: pick(['starry', 'love', 'cheer'], seed),
      text: pick(
        [
          `Tagesziel geschafft${name ? `, ${name}` : ''}! Ich bin so stolz auf dich 🎉`,
          'Kreis voll! Alles ab jetzt ist Bonus 🌟',
          'Wow, Tagesziel erreicht! Gönn dir was 🍓',
          'Kreis voll! Ich mach den Quokka-Hops für dich 💃',
          'Geschafft! Heute darfst du dich richtig feiern 🥳',
          `${pts} Punkte! Du bist heute eine Legende 👑`,
          'Ziel erreicht! Jetzt Kapselautomat oder Couch? Beides verdient 🎁🛋️',
          'Ich hab’s gewusst – du schaffst das! Tagesziel ✅',
          'Voller Kreis = glückliche Kora 🥹',
        ],
        seed
      ),
    };
  }
  if (hour >= 23 || hour < 5) {
    return { mood: 'sleepy', text: 'Es ist spät … Schlaf ist auch eine Quest. Gute Nacht! 😴' };
  }
  if (!state.moodLog[dayKey()]) {
    return { mood: 'neutral', text: `${hey} Wie geht’s dir heute?`, button: 'Erzählen', dialog: 'checkin' };
  }
  const meds = entriesToday(state).some((e) => e.task === 'medikamente');
  if (!meds && hour >= 9) {
    return { mood: 'question', text: 'Kleine Erinnerung von mir: Hast du heute schon deine Medikamente genommen? 💊' };
  }
  // Auf die Stimmung vom Check-in eingehen
  const feeling = state.moodLog[dayKey()];
  if (feeling === 'schlecht') {
    return { mood: 'calm', text: 'Ich bin da, wenn du reden willst 🤎 Eine kleine Quest reicht heute völlig.' };
  }
  if (feeling === 'muede' && pts < goal / 2) {
    return { mood: 'calm', text: 'Heute ganz entspannt – jede Kleinigkeit zählt 🌿' };
  }
  // Besondere Tage (Feiertage, Advent …)
  const special = specialToday();
  if (special) return special;
  // Frage des Tages – Kora will dich kennenlernen
  if (!qotdToday(state)) {
    return { mood: 'question', text: pick(['Ich hab eine Frage des Tages für dich 🎲', 'Darf ich dich was fragen? Heute will ich was über dich wissen 🤔', 'Frage des Tages! Ich bin so neugierig 👀'], seed), button: '❓ Frage beantworten', dialog: 'qotd' };
  }
  // 🌦️ Einmal am Tag: Wetter in Magdeburg + Wetter-Quest
  const wxLine = weatherLine(state);
  if (wxLine) return wxLine;
  const advent = pick([true, false], seed + 'adv') ? adventLine() : null;
  if (advent) return advent;
  if (stoned) return stonedLine(state, seed);
  if (personal) return personal;
  // Manchmal erinnert sich Kora an deine Antworten
  const memory = pick([true, false, false], seed + 'm') ? memoryLine(state, seed) : null;
  if (memory) return memory;
  // Neue Gespräche freigeschaltet → Kora will reden
  if (freshChats(state) && pick([true, false, false], seed + 'c')) {
    return { mood: 'starry', text: pick(['Ich muss dir was erzählen! 🗣️', 'Hast du kurz Zeit? Mir ist was eingefallen 💭', 'Psst … ich hab eine Geschichte für dich 🤫'], seed), button: '💬 Erzähl!', dialog: 'chat' };
  }
  if (pts === 0) {
    return {
      mood: pick(['wink', 'cheer', 'neutral'], seed),
      text: pick(
        [
          hour < 11 ? `Guten Morgen${name ? `, ${name}` : ''}! ☀️ Lust auf eine kleine Quest zum Start?` : `${hey} Wie wär’s mit einer schnellen Quest?`,
          hour < 11 ? 'Morgen! Ein paar Liegestütze zum Wachwerden? 💪' : `Schön, dass du da bist${name ? `, ${name}` : ''}! Womit fangen wir an?`,
          'Der Kreis ist noch leer – lass uns den ersten Punkt holen! ⭕',
          'Ich hab Lust auf eine Quest. Du auch? 🐾',
          flavorLine(seed),
          flavorLine(seed + 'x'),
        ],
        seed
      ),
    };
  }
  const left = goal - pts;
  return {
    mood: pick(['neutral', 'cheer', 'wink', 'starry'], seed),
    text: pick(
      [
        `Noch ${left} Punkte bis zum Tagesziel – du schaffst das!`,
        `Schon ${pts} Punkte heute. Noch ${left}, dann ist der Kreis voll!`,
        `Läuft bei dir${name ? `, ${name}` : ''}! Nur noch ${left} Punkte 🌿`,
        `${pts} Punkte! Ich hüpf schon vor Freude 🦘`,
        `Nur noch ${left}! Das ist ungefähr ${Math.max(1, Math.ceil(left / 15))} kleine Quest${left > 15 ? 's' : ''} ✨`,
        `Guter Fortschritt! ${left} Punkte trennen dich vom vollen Kreis ⭕`,
        flavorLine(seed),
      ],
      seed
    ),
  };
}

// Sprechblase. Antippen von Kora öffnet einen Dialog.
export function koraBubble({ mood, text, button, dialog }, mini = false) {
  const open = dialog || 'menu';
  return `
    <section class="kora ${mini ? 'kora-mini' : ''}">
      <button class="kora-avatar" data-dialog="${open}" aria-label="Mit Kora reden">${koraImg(mood, mini ? 52 : 84)}</button>
      <div class="kora-bubble">
        ${mini ? '' : '<span class="kora-name">Kora</span>'}
        <p>${String(text).replace(/🍓/g, '<span class="berry">🍓</span>')}</p>
        ${
          mini
            ? ''
            : `<button class="kora-btn ${button ? '' : 'is-quiet'}" data-dialog="${open}">${button || '💬 Mit Kora reden'}</button>`
        }
      </div>
    </section>`;
}

export const koraTips = {
  sport: { mood: 'wink', text: 'Muskelversagen bringt am meisten – aber jedes Mal 5 Punkte weniger. Danach lieber eine andere Übung 😉' },
  struktur: { mood: 'neutral', text: 'Tipp: Mit Timer gibt es Punkte nach Zeit. Ich passe auf die Uhr auf ⏱' },
  leben: { mood: 'calm', text: 'Schon ein paar Sätze im Journal tun gut. Ich lese nicht mit, versprochen 🙈' },
  wissen: { mood: 'starry', text: 'Jeden Tag ein kleines bisschen schlauer – Quokka-Gehirne wachsen auch! 🧠 Mit Timer gibt’s Punkte nach Zeit.' },
  soziales: (state) =>
    state.socialMedia
      ? { mood: 'starry', text: 'TikToks bringen am meisten – die sind ja auch die meiste Arbeit. Ich bin dein größter Fan! 🎬' }
      : { mood: 'love', text: 'Ein Kompliment kostet nichts und macht zwei Leute glücklich – dich und die andere Person 💐' },
};

const REACTIONS = {
  cute: [
    { mood: 'love', text: 'Sooo toll! 💕' },
    { mood: 'starry', text: 'Quokka-stolz! 🐾' },
    { mood: 'jump', text: 'Yaaay! 🌸' },
    { mood: 'cheer', text: 'Du Süße, stark! 💖' },
    { mood: 'love', text: 'Hach, toll gemacht 🥹' },
  ],
  baddie: [
    { mood: 'wink', text: 'Slay. 💅' },
    { mood: 'starry', text: 'Ate. Keine Krümel.' },
    { mood: 'cheer', text: 'Genau so. 😏' },
    { mood: 'wink', text: 'Zu gut. 💋' },
    { mood: 'calm', text: 'Standard für dich.' },
  ],
  tiktok: [
    { mood: 'wink', text: 'Slay 💅' },
    { mood: 'starry', text: 'Main character energy ✨' },
    { mood: 'cheer', text: 'No cap, das war clean.' },
    { mood: 'wink', text: 'It’s giving Disziplin 😮‍💨' },
    { mood: 'love', text: 'Lowkey stolz auf dich 🫶' },
  ],
  calm: [
    { mood: 'neutral', text: 'Sauber.' },
    { mood: 'wink', text: 'Gut gemacht.' },
    { mood: 'cheer', text: 'Läuft.' },
    { mood: 'calm', text: 'Solide.' },
  ],
};

export function koraReaction(seed, state) {
  const own = state && REACTIONS[toneOf(state)];
  if (own) return pick(own, seed);
  return pick(
    [
      { mood: 'cheer', text: 'Stark!' },
      { mood: 'starry', text: 'Weiter so!' },
      { mood: 'love', text: 'Kora ist stolz!' },
      { mood: 'wink', text: 'Nice!' },
      { mood: 'surprised', text: 'Wow!' },
    ],
    seed
  );
}
