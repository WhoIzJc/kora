// The Daily Offer – Kora als Game Director.
//
// Jeden Tag stellt Kora drei Angebote zusammen (eins pro Kategorie). Die Auswahl
// passiert lokal auf dem Handy und berücksichtigt:
//   • deine Interessen (aus dem Start-Menü)
//   • vernachlässigte Kategorien (wenig Punkte in den letzten 7 Tagen)
//   • aufgeschobene Quests (z. B. seit Tagen nicht gesaugt)
//   • deine bisherigen Entscheidungen (angenommen / abgelehnt)
//   • deine Stimmung vom Check-in (müde → leichtere Angebote)
// Innerhalb eines Tages bleibt die Auswahl gleich (fester Zufall pro Tag).
import { categories } from './categories.js';
import { dayKey } from './store.js';

export const INTERESTS = [
  { id: 'musik', label: '🎸 Musik' },
  { id: 'lesen', label: '📚 Lesen & Lernen' },
  { id: 'kreativ', label: '🎨 Kreatives' },
  { id: 'kochen', label: '🍳 Kochen' },
  { id: 'natur', label: '🌳 Natur & Draußen' },
  { id: 'achtsam', label: '🧘 Achtsamkeit' },
  { id: 'gaming', label: '🎮 Gaming' },
  { id: 'freunde', label: '👥 Freunde & Familie' },
];

// min: Dauer in Minuten (null = über den Tag verteilt)
// tags: passende Interessen · task: zugehörige Quest (für "aufgeschoben")
// easy: geht auch an müden Tagen
export const OFFERS = [
  // ---------- Struktur ----------
  { id: 'speedrun', cat: 'struktur', icon: '⏱️', title: 'The Speedrun', min: 12, task: 'zimmer',
    text: 'Wie stark kannst du dein Zimmer in nur 12 Minuten verändern?' },
  { id: 'five-things', cat: 'struktur', icon: '✋', title: 'Five Things', min: 5, easy: true,
    text: 'Räum genau fünf Dinge weg, die gerade nicht an ihrem Platz sind.' },
  { id: 'clean-desk', cat: 'struktur', icon: '🖥️', title: 'Clean Desk', min: 10,
    text: 'Schreibtisch komplett frei machen – nur was du wirklich brauchst, darf bleiben.' },
  { id: 'dust-revenge', effort: 1.1, cat: 'struktur', icon: '🧹', title: 'Revenge of the Dust', min: 35, task: 'staubsaugen',
    text: 'Der Staubsauger wartet schon auf dich. Einmal komplett durch – Ecken inklusive.' },
  { id: 'sink-zero', cat: 'struktur', icon: '🚰', title: 'Sink Zero', min: 10, task: 'geschirr',
    text: 'Spüle leer, Arbeitsfläche frei – ein sauberer Neustart für die Küche.' },
  { id: 'laundry', cat: 'struktur', icon: '🧺', title: 'Laundry Mission', min: 15,
    text: 'Eine Ladung Wäsche: waschen, aufhängen oder zusammenlegen – du entscheidest.' },
  { id: 'the-drawer', cat: 'struktur', icon: '🗄️', title: 'The Drawer', min: 10,
    text: 'Eine einzige Schublade komplett ausmisten. Was findest du darin?' },
  { id: 'tomorrow-me', cat: 'struktur', icon: '📝', title: 'Tomorrow-Me', min: 5, easy: true,
    text: 'Schreib dir drei Dinge auf, die morgen wichtig sind. Dein Zukunfts-Ich dankt dir.' },
  { id: 'digital-clean', cat: 'struktur', icon: '📱', title: 'Digital Declutter', min: 10, easy: true, tags: ['gaming'],
    text: 'Lösch 30 alte Screenshots oder räum deinen Handy-Homescreen auf.' },
  { id: 'hallway', cat: 'struktur', icon: '🚪', title: 'First Impression', min: 10, task: 'flur',
    text: 'Der Flur ist das Erste, was man sieht. Schuhe, Jacken, Kram – 10 Minuten Ordnung.' },

  // ---------- Leben & Gesundheit ----------
  { id: 'talent-test', effort: 1.25, cat: 'leben', icon: '🎵', title: 'The Talent Test', min: 15, tags: ['musik'],
    text: 'Schaffst du es, ein komplett eigenes kurzes Musikstück aufzunehmen – ohne Vorbereitung?' },
  { id: 'practice', cat: 'leben', icon: '🎸', title: 'Practice Session', min: 20, tags: ['musik'],
    text: '20 Minuten üben – und zwar genau das Stück, das du noch nicht kannst.' },
  { id: 'chapter-one', cat: 'leben', icon: '📖', title: 'Chapter One', min: 15, tags: ['lesen'], easy: true,
    text: 'Lies 15 Minuten in einem Buch. Handy in einen anderen Raum.' },
  { id: 'brain-snack', cat: 'leben', icon: '🧠', title: 'Brain Snack', min: 10, tags: ['lesen'], easy: true,
    text: 'Lerne heute etwas Neues: ein Erklärvideo, ein Artikel oder zehn Vokabeln.' },
  { id: 'blind-sketch', cat: 'leben', icon: '✏️', title: 'Blind Sketch', min: 10, tags: ['kreativ'],
    text: 'Zeichne einen Gegenstand in deinem Zimmer – ohne aufs Blatt zu schauen.' },
  { id: 'photo-hunt', cat: 'leben', icon: '📷', title: 'Photo Hunt', min: 15, tags: ['kreativ', 'natur'],
    text: 'Mach fünf Fotos von Dingen, die dir heute gefallen. Nur fünf.' },
  { id: 'chefs-special', effort: 1.1, cat: 'leben', icon: '👨‍🍳', title: 'Chef’s Special', min: 30, tags: ['kochen'], task: 'gekocht',
    text: 'Koch etwas, das du noch nie gemacht hast.' },
  { id: 'vitamin', cat: 'leben', icon: '🥝', title: 'Vitamin Boost', min: 5, tags: ['kochen'], easy: true, task: 'fruechte',
    text: 'Mach dir einen kleinen Snack aus Obst oder Gemüse – schön angerichtet.' },
  { id: 'sunlight', cat: 'leben', icon: '☀️', title: 'Sunlight Walk', min: 20, tags: ['natur'],
    text: '20 Minuten raus – ohne Kopfhörer. Was hörst du alles?' },
  { id: 'reset', cat: 'leben', icon: '🫧', title: 'Reset Button', min: 5, tags: ['achtsam'], easy: true,
    text: 'Fünf Minuten bewusst atmen. Einfach sitzen, nichts tun, nichts müssen.' },
  { id: 'three-good', cat: 'leben', icon: '🌟', title: 'Three Good Things', min: 5, tags: ['achtsam'], easy: true, task: 'journal',
    text: 'Schreib drei Dinge auf, die heute gut waren. Auch kleine zählen.' },
  { id: 'offline-hour', effort: 0.6, cat: 'leben', icon: '📵', title: 'Offline Hour', min: 60, tags: ['achtsam'],
    text: 'Eine ganze Stunde ohne Handy. Kora passt so lange auf die App auf.' },
  { id: 'say-hi', cat: 'leben', icon: '💬', title: 'Say Hi', min: 10, tags: ['freunde'], easy: true,
    text: 'Melde dich bei jemandem, von dem du lange nichts gehört hast.' },
  { id: 'hydration', cat: 'leben', icon: '💧', title: 'Hydration Quest', min: null, easy: true,
    text: 'Trink heute sechs Gläser Wasser. Über den Tag verteilt.' },
  { id: 'level-design', cat: 'leben', icon: '🕹️', title: 'Level Design', min: 10, tags: ['gaming', 'kreativ'], easy: true,
    text: 'Denk dir eine eigene Quest aus und füge sie in einer Kategorie hinzu. Du bist jetzt Game Designer.' },

  // ---------- Sport ----------
  { id: 'comeback', cat: 'sport', icon: '🔥', title: 'The Comeback', min: 8, easy: true,
    text: 'Eine kurze, leichte Bewegungseinheit. Heute geht es nur ums Anfangen.' },
  { id: 'push-limit', effort: 1.3, cat: 'sport', icon: '💪', title: 'Push Limit', min: 10, task: 'liegestuetze',
    text: 'Schaffst du heute einen Liegestütz mehr als beim letzten Mal?' },
  { id: 'plank-duel', effort: 1.3, cat: 'sport', icon: '🧱', title: 'Plank Duel', min: 5,
    text: 'Halte die Plank so lange du kannst. Pause. Und dann versuchst du, dich selbst zu schlagen.' },
  { id: 'seven-storm', effort: 1.35, cat: 'sport', icon: '⚡', title: 'Seven Minute Storm', min: 7,
    text: 'Sieben Minuten Ganzkörper-Workout, keine Pause. Kurz, aber heftig.' },
  { id: 'stretch', cat: 'sport', icon: '🧘', title: 'Stretch & Chill', min: 10, tags: ['achtsam'], easy: true,
    text: 'Zehn Minuten dehnen. Dein Rücken wird dir danken.' },
  { id: 'stair-master', cat: 'sport', icon: '🪜', title: 'Stair Master', min: 10,
    text: 'Zehnmal die Treppe hoch und runter. Zähl laut mit.' },
  { id: 'into-the-wild', effort: 1.15, cat: 'sport', icon: '🏃', title: 'Into the Wild', min: 25, tags: ['natur'],
    text: 'Joggen oder zügig gehen – aber auf einer Strecke, die du noch nie gelaufen bist.' },
  { id: 'dance-break', cat: 'sport', icon: '💃', title: 'Dance Break', min: 10, tags: ['musik'], easy: true,
    text: 'Drei Lieder, volle Lautstärke, tanzen. Niemand guckt zu.' },
  { id: 'squat-ladder', effort: 1.2, cat: 'sport', icon: '🦵', title: 'Squat Ladder', min: 10, task: 'squats',
    text: '1, 2, 3 … bis 10 Squats mit kurzen Pausen. Macht zusammen 55.' },
  { id: 'gaming-reps', cat: 'sport', icon: '🎮', title: 'Respawn Reps', min: null, tags: ['gaming'],
    text: 'Heute beim Zocken: Jedes Mal, wenn du verlierst oder stirbst, 5 Squats.' },

  // ---------- Mehr Struktur ----------
  { id: 'fridge-check', cat: 'struktur', icon: '🧊', title: 'Fridge Check', min: 10, tags: ['kochen'],
    text: 'Kühlschrank durchschauen: Abgelaufenes raus, Rest ordentlich hinstellen.' },
  { id: 'bed-reset', cat: 'struktur', icon: '🛏️', title: 'Fresh Sheets', min: 15,
    text: 'Bett frisch beziehen. Heute Abend dankt dir dein Rücken – und deine Nase.' },
  { id: 'two-minute', cat: 'struktur', icon: '⏲️', title: 'Two-Minute Rule', min: 10, easy: true,
    text: 'Alles, was weniger als zwei Minuten dauert: sofort erledigen. 10 Minuten lang.' },
  { id: 'trash-run', cat: 'struktur', icon: '🗑️', title: 'Trash Run', min: 5, easy: true,
    text: 'Alle Mülleimer leeren und runterbringen. Schnell, befriedigend, fertig.' },
  { id: 'clothes-chair', cat: 'struktur', icon: '🪑', title: 'The Chair', min: 10,
    text: 'Der Klamottenstuhl. Du weißt, welcher. Heute wird er befreit.' },
  { id: 'inbox-zero', cat: 'struktur', icon: '📧', title: 'Inbox Zero-ish', min: 10, easy: true,
    text: 'Zehn Minuten Mails oder Nachrichten beantworten, die schon zu lange warten.' },
  { id: 'plant-care', cat: 'struktur', icon: '🪴', title: 'Plant Parent', min: 5, easy: true, tags: ['natur'],
    text: 'Pflanzen gießen, welke Blätter ab, kurz mit ihnen reden. Wirklich.' },
  { id: 'bathroom-blitz', effort: 1.1, cat: 'struktur', icon: '🚿', title: 'Bathroom Blitz', min: 15,
    text: 'Waschbecken, Spiegel, Klo – 15 Minuten und das Bad glänzt.' },
  { id: 'bag-dump', cat: 'struktur', icon: '🎒', title: 'Bag Dump', min: 5, easy: true,
    text: 'Rucksack oder Tasche komplett ausleeren. Was davon braucht da wirklich keiner?' },
  { id: 'week-plan', cat: 'struktur', icon: '🗓️', title: 'Week Planner', min: 10,
    text: 'Plan die nächsten sieben Tage grob: Termine, eine Sport-Session, eine Pause.' },
  { id: 'donate-box', cat: 'struktur', icon: '📦', title: 'Donate Box', min: 15,
    text: 'Fünf Dinge finden, die du nicht mehr brauchst – ab in eine Spenden-Kiste.' },
  { id: 'window-wipe', cat: 'struktur', icon: '🪟', title: 'Clear View', min: 10,
    text: 'Ein Fenster putzen. Nur eins. Und dann staunen, wie viel heller es ist.' },

  // ---------- Mehr Leben & Gesundheit ----------
  { id: 'new-recipe', cat: 'leben', icon: '🥗', title: 'Rainbow Plate', min: 20, tags: ['kochen'], task: 'gekocht',
    text: 'Eine Mahlzeit mit mindestens vier verschiedenen Farben. Je bunter, desto besser.' },
  { id: 'podcast-walk', cat: 'leben', icon: '🎧', title: 'Podcast Walk', min: 25, tags: ['lesen', 'natur'],
    text: 'Eine Folge von einem Podcast, der dich interessiert – beim Spazierengehen.' },
  { id: 'letter', cat: 'leben', icon: '✉️', title: 'Snail Mail', min: 15, tags: ['freunde', 'kreativ'],
    text: 'Schreib eine Karte oder einen kleinen Brief – auf Papier. Abschicken optional.' },
  { id: 'cold-splash', cat: 'leben', icon: '🧊', title: 'Cold Splash', min: 5, easy: true,
    text: 'Zum Ende der Dusche 30 Sekunden kalt. Danach fühlst du dich wie ein Superheld.' },
  { id: 'sky-watch', cat: 'leben', icon: '🌌', title: 'Sky Watch', min: 10, tags: ['natur', 'achtsam'], easy: true,
    text: 'Zehn Minuten in den Himmel schauen – Wolken, Sterne oder Sonnenuntergang.' },
  { id: 'doodle', cat: 'leben', icon: '🖍️', title: 'Doodle Time', min: 10, tags: ['kreativ'], easy: true,
    text: 'Kritzel zehn Minuten ohne Plan. Vielleicht entsteht ja ein Quokka? 🦘' },
  { id: 'song-learn', effort: 1.1, cat: 'leben', icon: '🎶', title: 'Lyrics Master', min: 15, tags: ['musik'],
    text: 'Lerne den Text von einem Lied komplett auswendig. Dann einmal laut mitsingen.' },
  { id: 'body-scan', cat: 'leben', icon: '🫀', title: 'Body Scan', min: 10, tags: ['achtsam'], easy: true,
    text: 'Leg dich hin und spür nacheinander in jeden Körperteil. Von den Zehen bis zum Kopf.' },
  { id: 'tea-ritual', cat: 'leben', icon: '🍵', title: 'Tea Ritual', min: 10, tags: ['achtsam'], easy: true,
    text: 'Mach dir einen Tee und trink ihn ohne Handy. Nur du und die Tasse.' },
  { id: 'new-word', cat: 'leben', icon: '🔤', title: 'Word of the Day', min: 5, tags: ['lesen'], easy: true,
    text: 'Lern ein neues Wort (gern auf Englisch) und benutz es heute dreimal.' },
  { id: 'meal-prep', effort: 1.1, cat: 'leben', icon: '🍱', title: 'Meal Prep', min: 30, tags: ['kochen'],
    text: 'Koch heute einmal für zwei Tage. Dein Morgen-Ich isst schon mit.' },
  { id: 'gaming-detox', cat: 'leben', icon: '🕹️', title: 'Retro Hour', min: 30, tags: ['gaming'],
    text: 'Spiel ein altes Lieblingsspiel – aber nur eine Runde und dann bewusst aufhören.' },
  { id: 'compliment-self', cat: 'leben', icon: '🪞', title: 'Mirror Talk', min: 5, easy: true,
    text: 'Sag deinem Spiegelbild drei nette Sachen. Ja, laut. Ja, das zählt.' },
  { id: 'friend-call', cat: 'leben', icon: '📞', title: 'Real Call', min: 15, tags: ['freunde'],
    text: 'Ruf jemanden an statt zu schreiben. Einfach so, ohne Grund.' },

  // ---------- Mehr Sport ----------
  { id: 'wall-sit', effort: 1.3, cat: 'sport', icon: '🧱', title: 'Wall Sit Challenge', min: 5,
    text: 'Setz dich an die Wand wie auf einen unsichtbaren Stuhl. Wie lange hältst du durch?' },
  { id: 'jump-rope', effort: 1.35, cat: 'sport', icon: '🪢', title: 'Invisible Rope', min: 8,
    text: 'Seilspringen – mit oder ohne Seil. 8 Runden à 30 Sekunden.' },
  { id: 'walk-call', cat: 'sport', icon: '🚶', title: 'Walk & Talk', min: 20, tags: ['freunde'], easy: true,
    text: 'Telefonier mit jemandem – aber im Gehen. Zwei Quests in einer!' },
  { id: 'yoga-flow', cat: 'sport', icon: '🧘', title: 'Sun Salutation', min: 10, tags: ['achtsam'],
    text: 'Fünf Sonnengrüße hintereinander. Langsam, bewusst, mit Atmung.' },
  { id: 'burpee-ten', effort: 1.4, cat: 'sport', icon: '💥', title: 'Burpee Ten', min: 5,
    text: 'Zehn Burpees. Hart, kurz, und danach bist du offiziell wach.' },
  { id: 'bike-ride', effort: 1.1, cat: 'sport', icon: '🚲', title: 'Bike Ride', min: 30, tags: ['natur'],
    text: 'Eine Runde Fahrrad fahren – egal wohin. Auf Rottnest machen das alle! 🏝️' },
  { id: 'balance', cat: 'sport', icon: '🦩', title: 'Flamingo', min: 5, easy: true,
    text: 'Eine Minute auf einem Bein stehen, dann wechseln. Bonus: Augen zu.' },
  { id: 'shadow-box', effort: 1.3, cat: 'sport', icon: '🥊', title: 'Shadow Boxing', min: 6,
    text: 'Drei Runden à zwei Minuten Schattenboxen. Musik an, Fäuste hoch!' },
  { id: 'step-goal', cat: 'sport', icon: '👟', title: 'Step Hunter', min: null, tags: ['natur'],
    text: 'Heute 8.000 Schritte. Nimm Treppen, geh Umwege, lauf beim Telefonieren.' },
  { id: 'core-five', effort: 1.25, cat: 'sport', icon: '🔥', title: 'Core Five', min: 5,
    text: 'Fünf Minuten Bauch: Crunches, Plank, Beinheben – je eine Minute, dann von vorn.' },
  { id: 'mobility', cat: 'sport', icon: '🌀', title: 'Mobility Minute', min: 8, easy: true,
    text: 'Schultern kreisen, Hüfte öffnen, Nacken lockern. Acht Minuten Wartung für den Körper.' },
  { id: 'game-dance', cat: 'sport', icon: '🕺', title: 'Just Dance', min: 15, tags: ['gaming', 'musik'],
    text: 'Ein Tanzspiel oder Tanzvideo nachmachen. 15 Minuten, volle Energie.' },
];

// ---------- Automatische Balance ----------
// Punkte ergeben sich aus Dauer und Anstrengung – nicht von Hand gesetzt.
// Kurve wächst langsamer als die Zeit (lange Angebote sollen nicht das ganze Tagesziel abräumen):
//   5 min ≈ 15 P · 10 min ≈ 20 · 15 min ≈ 25 · 20 min ≈ 30 · 30 min ≈ 40 · max 60
// effort: >1 = anstrengend (z. B. HIIT), <1 = eher passiv (z. B. Offline Hour)
// easy-Angebote: ×0,9 · "Ganzer Tag" (min: null) zählt wie 12 Minuten
// Damit liegt ein Daily Offer bei ~15–40 % des Standard-Tagesziels (100 P).
const round5 = (n) => Math.round(n / 5) * 5;
export function balancePoints(o) {
  const minutes = o.min ?? 12;
  const effort = (o.effort ?? 1) * (o.easy ? 0.9 : 1);
  return Math.min(60, Math.max(15, round5((8 + 2.2 * minutes ** 0.8) * effort)));
}
for (const o of OFFERS) o.points = balancePoints(o);

export const offerById = (id) => OFFERS.find((o) => o.id === id);

// ---------- Fester Zufall pro Tag ----------

function seedFrom(str) {
  let h = 1779033703;
  for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 3432918353);
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return dayKey(d);
}

// Wie viele Tage ist die Quest her? (Infinity = in den letzten 14 Tagen nie)
function daysSinceTask(state, taskId) {
  let latest = 0;
  for (const e of state.entries) if (e.task === taskId && e.t > latest) latest = e.t;
  return latest ? Math.floor((Date.now() - latest) / 864e5) : Infinity;
}

// Seit wie vielen Tagen gibt es Einträge?
function usageDays(state) {
  const first = Object.keys(state.history).sort()[0];
  if (!first) return 0;
  return Math.round((new Date(dayKey()) - new Date(first)) / 864e5);
}

function catPointsLastWeek(state, cat) {
  let sum = 0;
  for (let i = 0; i < 7; i++) sum += state.history[daysAgo(i)]?.[cat] || 0;
  return sum;
}

// Bewertet ein Angebot und liefert gleich Koras Begründung mit
function score(state, offer, recent) {
  const interests = state.interests || [];
  const log = state.offerLog?.[offer.id] || { a: 0, d: 0 };
  const feeling = state.moodLog?.[dayKey()];
  let s = 1;
  let why = '';

  const match = (offer.tags || []).find((t) => interests.includes(t));
  if (match) {
    s *= 3.5;
    why = `Weil du ${INTERESTS.find((i) => i.id === match).label.replace(/^\S+\s/, '')} magst`;
  }

  // "Aufgeschoben" / "vernachlässigt" erst, wenn du die App schon eine Weile nutzt
  const usage = usageDays(state);
  if (offer.task && usage >= 5) {
    const since = Math.min(daysSinceTask(state, offer.task), usage);
    if (since >= 5) {
      s *= 2.5;
      why = since >= 14 ? 'Seit über zwei Wochen liegen geblieben' : `Seit ${since} Tagen aufgeschoben`;
    }
  }

  const weekPts = catPointsLastWeek(state, offer.cat);
  if (weekPts < 40 && usage >= 3) {
    s *= 1.6;
    if (!why) why = weekPts === 0 ? `Diese Woche noch nichts in ${categories.find((c) => c.id === offer.cat).short}` : '';
  }

  // Aus deinen Entscheidungen lernen
  s *= (1 + Math.min(log.a, 5) * 0.35) / (1 + Math.min(log.d, 5) * 0.45);
  if (!why && log.a >= 2) why = `Hast du schon ${log.a}× angenommen`;

  if ((feeling === 'muede' || feeling === 'schlecht') && !offer.easy) s *= 0.25;
  if (feeling === 'super' && offer.min >= 15) s *= 1.4;

  if (recent.has(offer.id)) s *= 0.08; // nicht dasselbe wie gestern
  return { s, why };
}

// Ids der Angebote der letzten Tage (damit es abwechslungsreich bleibt)
function recentIds(state) {
  return new Set(state.offerHistory?.flatMap((h) => h.ids) || []);
}

export function generateOffers(state, exclude = []) {
  const rnd = seedFrom(`${dayKey()}|${state.name}|${state.offers?.rerolled ? 'r' : ''}`);
  const recent = recentIds(state);
  // Ein Angebot pro Kategorie, für die es Angebote gibt (Sport, Struktur, Leben)
  return categories.filter((c) => OFFERS.some((o) => o.cat === c.id)).map((c) => {
    const pool = OFFERS.filter((o) => o.cat === c.id && !exclude.includes(o.id)).map((o) => ({ o, ...score(state, o, recent) }));
    const total = pool.reduce((a, p) => a + p.s, 0);
    let r = rnd() * total;
    const chosen = pool.find((p) => (r -= p.s) <= 0) || pool[pool.length - 1];
    return { id: chosen.o.id, status: 'open', why: chosen.why };
  });
}

// Sorgt dafür, dass es für heute Angebote gibt
export function ensureOffers(state) {
  if (state.offers?.day === dayKey()) return false;
  // Gestrige Angebote merken (für Abwechslung, max. 3 Tage)
  if (state.offers?.items) {
    state.offerHistory = [{ day: state.offers.day, ids: state.offers.items.map((i) => i.id) }, ...(state.offerHistory || [])].slice(0, 3);
  }
  state.offerCount = (state.offerCount || 0) + 1;
  state.offers = { day: dayKey(), number: state.offerCount, revealed: false, rerolled: false, items: [] };
  state.offers.items = generateOffers(state);
  return true;
}

export function logDecision(state, id, kind) {
  state.offerLog ||= {};
  const l = (state.offerLog[id] ||= { a: 0, d: 0 });
  l[kind] += 1;
}
