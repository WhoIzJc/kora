// Rang-System: Der Rang zählt NUR die Punkte der letzten 30 Tage.
// Wer nachlässt, fällt also auch wieder ab.
//
// Bezug: Tagesziel 100 Punkte → 30 Tage voll = 3.000 Punkte.
export const RANK_DAYS = 30;

export const RANKS = [
  { id: 'E', name: 'Beginner', min: 0, color: '#a5826a' },
  { id: 'D', name: 'Apprentice', min: 300, color: '#a3abba' }, // ~3 volle Tage
  { id: 'C', name: 'Experienced', min: 750, color: '#4fb08f' }, // ~ jeden 4. Tag
  { id: 'B', name: 'Advanced', min: 1500, color: '#6488e6' }, // jeden 2. Tag
  { id: 'A', name: 'Elite', min: 2250, color: '#c474e6' }, // 3 von 4 Tagen
  { id: 'S', name: 'Master', min: 3000, color: '#e89a3c' }, // jeden Tag
  { id: 'S+', name: 'Legend', min: 3900, color: '#ecbf4b' }, // jeden Tag 130 %
];

export function rankInfo(points30) {
  let index = 0;
  for (let i = 0; i < RANKS.length; i++) if (points30 >= RANKS[i].min) index = i;
  const rank = RANKS[index];
  const next = RANKS[index + 1] || null;
  return { rank, index, next, missing: next ? next.min - points30 : 0 };
}
