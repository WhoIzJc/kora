// Die Kategorien der App. Hier kannst du Namen und Farben ändern.
//
// name:     voller Name (Kategorie-Seite)
// short:    kurzer Name, wo wenig Platz ist (Netzdiagramm)
// optional: Extra-Skill – erscheint erst, wenn er freigeschaltet wurde
// statMax:  so viele Punkte (gesamt, für immer) braucht es für Stat 100 im Profil.
//           Gerechnet mit ~900 Tagen (≈ 2,5 Jahre) und einem typischen Tag
//           mit mehreren leichten oder einer schweren Quest in der Kategorie:
//             Sport     ~30 P/Tag  →  27.000
//             Struktur  ~45 P/Tag  →  40.000
//             Leben     ~42 P/Tag  →  38.000
//             Soziales  ~25 P/Tag  →  22.000  (mit Social Media eher mehr)
export const categories = [
  { id: 'sport', name: 'Sport', short: 'Sport', icon: '🏋️', color: '#ff6b35', statMax: 27000 },
  { id: 'struktur', name: 'Struktur', short: 'Struktur', icon: '🏠', color: '#3d8bfd', statMax: 40000 },
  { id: 'leben', name: 'Leben & Gesundheit', short: 'Leben', icon: '🌿', color: '#2ec27e', statMax: 38000 },
  { id: 'soziales', name: 'Soziales', short: 'Social', icon: '🫂', color: '#e64980', statMax: 22000 },
  //   Wissen  ~30 P/Tag (Schüler:innen mit Lernen eher mehr)  →  27.000
  { id: 'wissen', name: 'Wissen', short: 'Wissen', icon: '🧠', color: '#9775fa', statMax: 27000 },
];

// (früher gab es freischaltbare Kategorien – jetzt sind alle immer da)
export function activeCategories() {
  return categories;
}
