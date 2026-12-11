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
//             Soziales  ~30 P/Tag  →  27.000
export const categories = [
  { id: 'sport', name: 'Sport', short: 'Sport', icon: '🏋️', color: '#ff6b35', statMax: 27000 },
  { id: 'struktur', name: 'Struktur', short: 'Struktur', icon: '🏠', color: '#3d8bfd', statMax: 40000 },
  { id: 'leben', name: 'Leben & Gesundheit', short: 'Leben', icon: '🌿', color: '#2ec27e', statMax: 38000 },
  {
    id: 'soziales',
    name: 'Soziales',
    short: 'Social',
    icon: '📱',
    color: '#e64980',
    statMax: 27000,
    optional: true,
    pitch: 'Für Content Creator & Influencer: Stories, TikToks und Posts bringen Punkte.',
  },
];

// Kategorien, die diese Person gerade nutzt (Extra-Skills nur, wenn freigeschaltet)
export function activeCategories(state) {
  return categories.filter((c) => !c.optional || state.skills?.includes(c.id));
}

export const lockedSkills = (state) => categories.filter((c) => c.optional && !state.skills?.includes(c.id));
