// Level-System: Das Level kommt aus ALLEN jemals gesammelten Punkten (XP).
// Jedes Level kostet mehr XP als das vorherige.
//
// XP für den Schritt von Level n auf n+1:  100 + 2,6 · n^1,5  (auf 10 gerundet)
//   Level 1 → 2:      100 XP
//   Level 18 → 19:    300 XP
//   Level 50 → 51:  1.020 XP
//   Level 99 → 100: 2.660 XP
//
// Wer jeden Tag sein Tagesziel (100 Punkte) schafft, erreicht ungefähr:
//   Level 15 nach ~3 Wochen, Level 30 nach ~2,5 Monaten,
//   Level 50 nach ~7 Monaten, Level 75 nach ~1,5 Jahren, Level 100 nach ~3 Jahren.

export const MAX_LEVEL = 100;

export function xpForNextLevel(level) {
  return Math.round((100 + 2.6 * level ** 1.5) / 10) * 10;
}

export function levelInfo(totalXp) {
  let level = 1;
  let xp = totalXp;
  while (level < MAX_LEVEL && xp >= xpForNextLevel(level)) {
    xp -= xpForNextLevel(level);
    level++;
  }
  const needed = level < MAX_LEVEL ? xpForNextLevel(level) : 0;
  return { level, xpIntoLevel: xp, xpNeeded: needed, isMax: level === MAX_LEVEL };
}
