// Alle Quests. Punkte und Limits hier anpassen.
//
// Quest:
//   daily:  nur einmal pro Tag möglich
//   limit:  wie oft die Quest insgesamt pro Tag geht (alle Optionen + Timer zusammen)
//   note:   kleine Info unter dem Namen
//   timer:  optional – Timer stellen, Punkte gibt es erst, wenn er abgelaufen ist
//           (minutes: wählbare Minuten, rate: Punkte pro Minute)
//
// Option (variants):
//   points:   Punkte beim ersten Mal am Tag
//   decay:    jedes weitere Mal am selben Tag so viele Punkte weniger
//   min:      weniger als das gibt es nie
//   limit:    wie oft diese Option pro Tag geht
//   disables: sperrt nach Benutzung diese anderen Optionen (Nummer, ab 0) für den Tag
//   count:    vorher eine Zahl eintragen (z. B. wie viele Liegestütze) – { label, unit, max, step }
//             höhere Zahl als je zuvor = Rekord (+5 P Bonus), außer record: false
export const tasks = [
  // ---------- Sport ----------
  {
    id: 'liegestuetze',
    cat: 'sport',
    name: 'Liegestütze',
    icon: '💪',
    variants: [
      { label: '10 Stück', points: 10, limit: 5 },
      // 25 → 20 → 15 → 10 → 5, danach Schluss. Sperrt "10 Stück".
      { label: 'Muskelversagen', hint: 'so viele du schaffst', points: 25, decay: 5, min: 5, limit: 5, disables: [0],
        count: { label: 'Wie viele hast du geschafft?', unit: 'Stück', max: 300 } },
    ],
  },
  {
    id: 'situps',
    cat: 'sport',
    name: 'Sit-ups',
    icon: '🔥',
    variants: [
      { label: '10 Stück', points: 10, limit: 5 },
      { label: 'Muskelversagen', hint: 'so viele du schaffst', points: 25, decay: 5, min: 5, limit: 5, disables: [0],
        count: { label: 'Wie viele hast du geschafft?', unit: 'Stück', max: 300 } },
    ],
  },
  {
    id: 'squats',
    cat: 'sport',
    name: 'Squats',
    icon: '🦵',
    variants: [{ label: '15 Stück', points: 10, limit: 5 }],
  },

  // ---------- Struktur ----------
  {
    id: 'zimmer',
    cat: 'struktur',
    name: 'Zimmer aufräumen',
    icon: '🛏️',
    limit: 2,
    variants: [
      { label: 'Standard', points: 20 },
      { label: 'Chaos', points: 40, limit: 1 },
    ],
    timer: { minutes: [15, 30, 45, 60], rate: 1 },
  },
  {
    id: 'geschirr',
    cat: 'struktur',
    name: 'Geschirrspüler',
    icon: '🍽️',
    variants: [
      { label: 'Eingeräumt', points: 10, limit: 2 },
      { label: 'Ausgeräumt', points: 10, limit: 2 },
      { label: 'Bereits erledigt', hint: 'von jemand anderem', points: 3, limit: 2 },
    ],
  },
  {
    id: 'flur',
    cat: 'struktur',
    name: 'Flur ordnen',
    icon: '🚪',
    note: '10–25 min',
    limit: 1,
    variants: [{ label: 'Erledigt', points: 15 }],
    timer: { minutes: [10, 15, 20, 25], rate: 1 },
  },
  {
    id: 'staubsaugen',
    cat: 'struktur',
    name: 'Staubsaugen',
    icon: '🧹',
    note: '35–55 min · inkl. vorher aufräumen',
    limit: 1,
    variants: [{ label: 'Erledigt', points: 50 }],
    timer: { minutes: [35, 40, 45, 50, 55], rate: 1.1 },
  },
  {
    id: 'treppe',
    cat: 'struktur',
    name: 'Treppe putzen',
    icon: '🪜',
    note: '10–15 min',
    limit: 1,
    variants: [{ label: 'Erledigt', points: 15 }],
    timer: { minutes: [10, 15], rate: 1 },
  },
  {
    id: 'muell',
    cat: 'struktur',
    name: 'Müll rausbringen',
    icon: '🗑️',
    note: '5 min',
    limit: 2,
    variants: [
      { label: 'Rausgebracht', points: 6 },
      { label: '+ neue Tüten eingehängt', points: 10 },
    ],
  },

  // ---------- Leben & Gesundheit ----------
  {
    id: 'medikamente',
    cat: 'leben',
    name: 'Medikamente eingenommen',
    icon: '💊',
    daily: true,
    variants: [{ label: 'Eingenommen', points: 10 }],
  },
  {
    id: 'fruechte',
    cat: 'leben',
    name: 'Früchte essen',
    icon: '🍎',
    daily: true,
    variants: [{ label: 'Erledigt', points: 10 }],
  },
  {
    id: 'gekocht',
    cat: 'leben',
    name: 'Selbst gekocht',
    icon: '🍳',
    limit: 2,
    variants: [{ label: 'Erledigt', points: 20 }],
  },
  {
    id: 'journal',
    cat: 'leben',
    name: 'Journaling',
    icon: '📓',
    note: 'Gedanken, Gefühle, Dankbarkeit',
    journal: true, // eigene Karte mit Textfeld
    limit: 1, // Punkte 1× pro Tag – schreiben kannst du so oft du willst
    variants: [{ label: 'Speichern', points: 15 }],
  },
  {
    id: 'schritte',
    cat: 'leben',
    name: '10.000 Schritte',
    icon: '👟',
    note: 'Bonus',
    daily: true,
    variants: [{ label: 'Geschafft', points: 8 }],
  },
  {
    // Foto des Tages im Journal – erscheint nicht als Karte, nur im Journal-Tab
    id: 'foto',
    cat: 'leben',
    name: 'Foto des Tages',
    icon: '📷',
    internal: true,
    daily: true,
    variants: [{ label: 'Foto hinzugefügt', points: 5 }],
  },

  // ---------- Soziales ----------
  {
    id: 'kompliment',
    cat: 'soziales',
    name: 'Kompliment an eine fremde Person',
    icon: '💐',
    limit: 2,
    variants: [{ label: 'Gemacht', points: 10, decay: 5, min: 5 }],
  },
  {
    id: 'freund-schreiben',
    cat: 'soziales',
    name: 'Alten Freund angeschrieben',
    icon: '💌',
    note: 'jemand, dem du länger nicht geschrieben hast',
    limit: 2,
    variants: [{ label: 'Geschrieben', points: 10, decay: 5, min: 5 }],
  },
  {
    id: 'anrufen',
    cat: 'soziales',
    name: 'Jemanden angerufen',
    icon: '📞',
    limit: 1,
    variants: [{ label: 'Telefoniert', points: 15 }],
  },
  {
    id: 'treffen',
    cat: 'soziales',
    name: 'Mit Freunden getroffen',
    icon: '🍻',
    limit: 1,
    variants: [{ label: 'Getroffen', points: 25 }],
  },
  {
    id: 'helfen',
    cat: 'soziales',
    name: 'Jemandem geholfen',
    icon: '🤝',
    extra: true,
    limit: 2,
    variants: [{ label: 'Geholfen', points: 15, decay: 5, min: 5 }],
  },
  {
    id: 'familie',
    cat: 'soziales',
    name: 'Zeit mit Familie',
    icon: '👨‍👩‍👧',
    extra: true,
    daily: true,
    variants: [{ label: 'Erledigt', points: 15 }],
  },
  {
    id: 'neue-person',
    cat: 'soziales',
    name: 'Neue Person kennengelernt',
    icon: '👋',
    extra: true,
    daily: true,
    variants: [{ label: 'Kennengelernt', points: 20 }],
  },
  {
    id: 'danke',
    cat: 'soziales',
    name: 'Ehrlich Danke gesagt',
    icon: '🙏',
    extra: true,
    limit: 3,
    variants: [{ label: 'Gesagt', points: 5 }],
  },

  // Social Media – nur sichtbar, wenn man bei Kora "Ja" gesagt hat.
  // TikToks geben bewusst mehr – die sind die meiste Arbeit.
  {
    id: 'story',
    media: true,
    cat: 'soziales',
    name: 'Story posten',
    icon: '📸',
    limit: 3,
    variants: [{ label: 'Gepostet', points: 8, decay: 2, min: 4 }],
  },
  {
    id: 'tiktok-kurz',
    media: true,
    cat: 'soziales',
    name: 'Kurzes TikTok',
    icon: '🎬',
    note: 'bis ca. 30 Sekunden',
    limit: 2,
    variants: [{ label: 'Hochgeladen', points: 20, decay: 5, min: 10 }],
  },
  {
    id: 'tiktok-lang',
    media: true,
    cat: 'soziales',
    name: 'Längeres TikTok',
    icon: '🎥',
    note: 'ab ca. 1 Minute · mit Schnitt',
    limit: 1,
    variants: [{ label: 'Hochgeladen', points: 40 }],
  },
  {
    id: 'post',
    media: true,
    cat: 'soziales',
    name: 'Beitrag posten',
    icon: '🖼️',
    note: 'Allgemein · Insta, YouTube & Co.',
    limit: 2,
    variants: [{ label: 'Gepostet', points: 15, decay: 5, min: 5 }],
  },
];

// ---------- Neue Quests ----------
// Ohne "extra" sind sie sofort dabei, mit "extra: true" liegen sie unter
// "Mehr Quests" in der Kategorie und können mit einem Tipp hinzugefügt werden.
// Punkte orientieren sich an den bestehenden Quests (≈ 1 P pro Minute Aufwand,
// Mini-Gewohnheiten 5–10 P, große Sachen 20–25 P).
tasks.push(
  // Sport
  { id: 'plank', cat: 'sport', name: 'Plank', icon: '🧱', note: '1 Minute', limit: 3,
    variants: [{ label: '1 Minute gehalten', points: 10 }] },
  { id: 'joggen', cat: 'sport', name: 'Joggen', icon: '🏃', extra: true, limit: 1,
    variants: [{ label: 'Gelaufen', points: 25 }], timer: { minutes: [15, 20, 30, 45], rate: 1.2 } },
  { id: 'spazieren', cat: 'sport', name: 'Spaziergang', icon: '🚶', note: 'mind. 20 min', extra: true, limit: 2,
    variants: [{ label: 'Erledigt', points: 12 }] },
  { id: 'radfahren', cat: 'sport', name: 'Fahrrad fahren', icon: '🚴', extra: true, limit: 1,
    variants: [{ label: 'Gefahren', points: 25 }], timer: { minutes: [20, 30, 45, 60], rate: 0.9 } },
  { id: 'dehnen', cat: 'sport', name: 'Dehnen / Yoga', icon: '🧘', note: '10+ min', extra: true, limit: 1,
    variants: [{ label: 'Erledigt', points: 12 }] },
  { id: 'klimmzuege', cat: 'sport', name: 'Klimmzüge', icon: '🧗', extra: true,
    variants: [
      { label: '5 Stück', points: 10, limit: 5 },
      { label: 'Muskelversagen', hint: 'so viele du schaffst', points: 25, decay: 5, min: 5, limit: 5, disables: [0],
        count: { label: 'Wie viele hast du geschafft?', unit: 'Stück', max: 300 } },
    ] },
  { id: 'seilspringen', cat: 'sport', name: 'Seilspringen', icon: '🪢', extra: true, limit: 3,
    variants: [{ label: '100 Sprünge', points: 10 }] },

  // Struktur
  { id: 'waesche', cat: 'struktur', name: 'Wäsche', icon: '🧺',
    variants: [
      { label: 'Gewaschen', points: 8, limit: 1 },
      { label: 'Aufgehängt', points: 8, limit: 1 },
      { label: 'Zusammengelegt', points: 10, limit: 1 },
    ] },
  { id: 'bett', cat: 'struktur', name: 'Bett gemacht', icon: '🛌', extra: true, daily: true,
    variants: [{ label: 'Erledigt', points: 5 }] },
  { id: 'bad', cat: 'struktur', name: 'Bad putzen', icon: '🛁', extra: true, limit: 1,
    variants: [{ label: 'Erledigt', points: 25 }], timer: { minutes: [15, 20, 30], rate: 1.1 } },
  { id: 'fenster', cat: 'struktur', name: 'Fenster putzen', icon: '🪟', extra: true, limit: 1,
    variants: [{ label: 'Erledigt', points: 20 }] },
  { id: 'einkaufen', cat: 'struktur', name: 'Einkaufen', icon: '🛒', extra: true, limit: 1,
    variants: [{ label: 'Erledigt', points: 15 }] },
  { id: 'pflanzen', cat: 'struktur', name: 'Pflanzen gegossen', icon: '🪴', extra: true, daily: true,
    variants: [{ label: 'Gegossen', points: 5 }] },
  { id: 'kuehlschrank', cat: 'struktur', name: 'Kühlschrank ausmisten', icon: '🧊', extra: true, limit: 1,
    variants: [{ label: 'Erledigt', points: 15 }] },

  // Leben & Gesundheit
  { id: 'wasser', cat: 'leben', name: 'Genug Wasser getrunken', icon: '💧', note: 'ca. 2 Liter', daily: true,
    variants: [{ label: 'Geschafft', points: 8 }] },
  { id: 'frueh-schlafen', cat: 'leben', name: 'Vor 23 Uhr im Bett', icon: '🌙', extra: true, daily: true,
    variants: [{ label: 'Geschafft', points: 10 }] },
  { id: 'lesen', cat: 'wissen', name: 'Gelesen', icon: '📖', note: '15+ min', limit: 2,
    variants: [{ label: 'Erledigt', points: 10, decay: 5, min: 5 }] },
  { id: 'meditation', cat: 'leben', name: 'Meditiert', icon: '🫧', note: '5+ min', extra: true, daily: true,
    variants: [{ label: 'Erledigt', points: 10 }] },
  { id: 'handyfrei', cat: 'leben', name: 'Kein Handy vorm Schlafen', icon: '📵', note: '30 min vorher', extra: true, daily: true,
    variants: [{ label: 'Geschafft', points: 10 }] },
  { id: 'zahnseide', cat: 'leben', name: 'Zahnseide', icon: '🦷', extra: true, daily: true,
    variants: [{ label: 'Erledigt', points: 5 }] },
  { id: 'draussen', cat: 'leben', name: 'Draußen gewesen', icon: '☀️', note: 'frische Luft', extra: true, daily: true,
    variants: [{ label: 'Erledigt', points: 8 }] },

  // Wissen
  { id: 'doku', cat: 'wissen', name: 'Doku geschaut', icon: '🎬', note: 'mind. 20 min', limit: 1,
    variants: [{ label: 'Geschaut', points: 15 }] },
  { id: 'sprache', cat: 'wissen', name: 'Sprache gelernt', icon: '🗣️', note: 'z. B. Duolingo, 10+ min', daily: true,
    variants: [{ label: 'Gelernt', points: 10 }] },
  { id: 'neues-gelernt', cat: 'wissen', name: 'Was Neues gelernt', icon: '💡', note: 'Artikel, Video, Wikipedia-Loch', limit: 2,
    variants: [{ label: 'Gelernt', points: 8, decay: 3, min: 5 }] },
  { id: 'lern-podcast', cat: 'wissen', name: 'Wissens-Podcast / Hörbuch', icon: '🎧', note: '20+ min', extra: true, limit: 1,
    variants: [{ label: 'Gehört', points: 12 }] },
  { id: 'kurs', cat: 'wissen', name: 'Kurs / Tutorial', icon: '🧑‍💻', note: 'etwas Neues können', extra: true, limit: 1,
    variants: [{ label: 'Gemacht', points: 20 }], timer: { minutes: [20, 30, 45, 60], rate: 1 } },
  { id: 'nachrichten', cat: 'wissen', name: 'Nachrichten gelesen', icon: '📰', note: 'Was ist los in der Welt?', extra: true, daily: true,
    variants: [{ label: 'Gelesen', points: 5 }] },
  { id: 'quiz', cat: 'wissen', name: 'Quiz / Rätsel gelöst', icon: '🧩', note: 'Kreuzworträtsel, Sudoku, Quiz', extra: true, limit: 1,
    variants: [{ label: 'Gelöst', points: 8 }] }
);

// Ist die Quest bei dieser Person gerade aktiv (sichtbar)?
//   internal: nie als Karte (z. B. Foto des Tages)
//   media:    nur mit Social Media
//   taskPrefs: { id: 'on' | 'off' } – selbst hinzugefügt / ausgeblendet
export function taskActive(state, task) {
  if (task.internal) return false;
  if (task.media && state.socialMedia !== true) return false;
  if (task.custom) return true;
  const pref = state.taskPrefs?.[task.id];
  if (pref) return pref === 'on';
  if (task.extra && profileExtras.has(task.id)) return true; // Profil schaltet das Extra von Anfang an ein
  return !task.extra;
}

// Quests einer Kategorie, die man noch hinzufügen kann
export function catalogTasks(state, cat) {
  return allTasks().filter(
    (t) => t.cat === cat && !t.internal && !t.custom && !(t.media && state.socialMedia !== true) && !taskActive(state, t)
  );
}

// Eigene Quests (vom Handy aus hinzugefügt) – werden beim Laden gesetzt
let customTasks = [];
export function setCustomTasks(list) {
  customTasks = Array.isArray(list) ? list : [];
}

// Extras, die ein Profil von Anfang an aktiv hat (profiles.js: extrasOn) – ausblenden geht trotzdem
let profileExtras = new Set();
export function setProfileExtras(list) {
  profileExtras = new Set(list || []);
}

// Persönliche Quests aus profiles.js (z. B. Gitarre für Jesse) – werden beim Laden gesetzt
let profileTasks = [];
export function setProfileTasks(list) {
  profileTasks = (list || []).map((t) => ({ ...t, personal: true }));
}

export function allTasks() {
  return [...tasks, ...profileTasks, ...customTasks];
}

export function taskById(id) {
  return allTasks().find((t) => t.id === id);
}

export function timerPoints(task, minutes) {
  return Math.round(minutes * task.timer.rate);
}

function taskLimit(task) {
  return task.daily ? 1 : task.limit ?? Infinity;
}

// Ist die Quest für heute komplett ausgeschöpft?
export function taskFull(task, todayEntries) {
  return todayEntries.filter((e) => e.task === task.id).length >= taskLimit(task);
}

// Was eine Option gerade wert ist und ob sie noch geht
export function variantState(task, index, todayEntries) {
  const v = task.variants[index];
  const mine = todayEntries.filter((e) => e.task === task.id);
  const used = mine.filter((e) => e.variant === index).length;
  const blocked = task.variants.some(
    (other, j) => other.disables?.includes(index) && mine.some((e) => e.variant === j)
  );
  const full = taskFull(task, todayEntries) || (v.limit && used >= v.limit);
  const points = Math.max(v.min ?? 1, v.points - (v.decay || 0) * used);

  let reason = null;
  if (blocked) reason = 'heute gesperrt';
  else if (full) reason = 'Limit erreicht';
  return { points, disabled: Boolean(reason), reason };
}
