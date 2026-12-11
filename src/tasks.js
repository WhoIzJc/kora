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
      { label: 'Muskelversagen', points: 25, decay: 5, min: 5, limit: 5, disables: [0] },
    ],
  },
  {
    id: 'situps',
    cat: 'sport',
    name: 'Sit-ups',
    icon: '🔥',
    variants: [
      { label: '10 Stück', points: 10, limit: 5 },
      { label: 'Muskelversagen', points: 25, decay: 5, min: 5, limit: 5, disables: [0] },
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
    hidden: true,
    daily: true,
    variants: [{ label: 'Foto hinzugefügt', points: 5 }],
  },

  // ---------- Soziales (Extra-Skill, muss freigeschaltet werden) ----------
  // TikToks geben bewusst mehr – die sind die meiste Arbeit.
  {
    id: 'story',
    cat: 'soziales',
    name: 'Story posten',
    icon: '📸',
    limit: 3,
    variants: [{ label: 'Gepostet', points: 8, decay: 2, min: 4 }],
  },
  {
    id: 'tiktok-kurz',
    cat: 'soziales',
    name: 'Kurzes TikTok',
    icon: '🎬',
    note: 'bis ca. 30 Sekunden',
    limit: 2,
    variants: [{ label: 'Hochgeladen', points: 20, decay: 5, min: 10 }],
  },
  {
    id: 'tiktok-lang',
    cat: 'soziales',
    name: 'Längeres TikTok',
    icon: '🎥',
    note: 'ab ca. 1 Minute · mit Schnitt',
    limit: 1,
    variants: [{ label: 'Hochgeladen', points: 40 }],
  },
  {
    id: 'post',
    cat: 'soziales',
    name: 'Beitrag posten',
    icon: '🖼️',
    note: 'Allgemein · Insta, YouTube & Co.',
    limit: 2,
    variants: [{ label: 'Gepostet', points: 15, decay: 5, min: 5 }],
  },
];

// Eigene Quests (vom Handy aus hinzugefügt) – werden beim Laden gesetzt
let customTasks = [];
export function setCustomTasks(list) {
  customTasks = Array.isArray(list) ? list : [];
}

export function allTasks() {
  return [...tasks, ...customTasks];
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
