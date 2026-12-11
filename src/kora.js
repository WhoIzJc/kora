// Kora – ein kleiner Quokka, der dich durch die App begleitet.
// Bilder liegen in public/kora/ (ausgeschnitten mit tools/kora-sprites.mjs).
import { todayPoints, entriesToday, dayKey } from './store.js';
import { esc } from './util.js';
import { profileFor, activeDays, toneOf } from './profiles.js';

// Einmalige Nachricht, die gerade fällig ist (z. B. Gruß von Jesse an Hanna)
export function pendingSpecial(state) {
  const days = activeDays(state);
  return (profileFor(state)?.specials || []).find((s) => s.after <= days && !state.seenSpecials.includes(s.id)) || null;
}

// Gesichter:   neutral, cheer, starry, question, sad, surprised, wink, calm, grumpy, love
// Ganzkörper:  stand, jump, sleepy
export const FULL_BODY = ['stand', 'jump', 'sleepy'];

export function koraImg(mood = 'neutral', size = 64) {
  const src = `${import.meta.env.BASE_URL}kora/${mood}.webp`;
  return `<img class="kora-img ${FULL_BODY.includes(mood) ? 'is-full' : ''}${mood === 'stoned' ? ' is-stoned' : ''}" src="${src}" alt="" draggable="false" style="--size:${size}px" />`;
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
  if (pendingSpecial(state)) {
    return { mood: 'love', text: 'Psst … ich hab eine Nachricht für dich 💌', button: '💌 Nachricht lesen', dialog: 'special' };
  }
  // Persönliche Sprüche – an etwa jedem zweiten Tag/Punktestand
  const lines = profileFor(state)?.lines;
  const personal = lines?.length && pick([true, false], seed + 'p') ? pick(lines, seed) : null;
  const stoned = isStoned(state) && !(hour >= 23 || hour < 5);
  if (pts >= goal) {
    if (stoned) return { mood: 'stoned', text: pick(['Kreis voll … Zeit für ’nen Bubatz zur Belohnung 😮‍💨', 'Tagesziel geschafft, Bro. Ich bin so stolz … und so entspannt 🌿'], seed) };
    return {
      mood: pick(['starry', 'love', 'cheer'], seed),
      text: pick(
        [`Tagesziel geschafft${name ? `, ${name}` : ''}! Ich bin so stolz auf dich 🎉`,'Kreis voll! Alles ab jetzt ist Bonus 🌟', 'Wow, Tagesziel erreicht! Gönn dir was 🍓'],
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
  if (stoned) return stonedLine(state, seed);
  if (personal) return personal;
  if (pts === 0) {
    return {
      mood: 'wink',
      text:
        hour < 11
          ? pick([`Guten Morgen${name ? `, ${name}` : ''}! ☀️ Lust auf eine kleine Quest zum Start?`, 'Morgen! Ein paar Liegestütze zum Wachwerden? 💪'], seed)
          : pick([`${hey} Wie wär’s mit einer schnellen Quest?`, `Schön, dass du da bist${name ? `, ${name}` : ''}! Womit fangen wir an?`], seed),
    };
  }
  const left = goal - pts;
  return {
    mood: pick(['neutral', 'cheer', 'wink'], seed),
    text: pick(
      [
        `Noch ${left} Punkte bis zum Tagesziel – du schaffst das!`,
        `Schon ${pts} Punkte heute. Noch ${left}, dann ist der Kreis voll!`,
        `Läuft bei dir${name ? `, ${name}` : ''}! Nur noch ${left} Punkte 🌿`,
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
        <p>${text}</p>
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
