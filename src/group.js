// 👥 Die Gruppe: wer mit wem kann – Grundlage für Duo-Quests, Crew-Quests und Koras Sprüche.
//
// Stand Dezember 2026 (von Jesse):
//   • Fast alle kennen sich – nur Maggie und Hanna noch nicht.
//   • Etwas erwachsener (aber jung & humorvoll, alle unter 30): Laurin, Rebecca, Maggie, ein bisschen Henna.
//   • Rebecca kam über Laurin, Maggie über Laurin und Henna. Beide sind etwas für sich und
//     connecten am ehesten noch mit Uli, Jesse und Henna.
//   • Elli & Charly: beste Freundinnen · Hanna & Jesse: ein Paar · Henna & Laurin: beste Freunde
//     mit gelegentlichem unnötigem Beef · Uli & Jesse: beste Freunde
//   • Luna ist die Jüngste und hat am wenigsten mit Rebecca und Maggie zu tun.
//   • Laurin ist so halb der Gruppenleiter. Fast alle arbeiten bei der JugendFEIER Magdeburg
//     (nicht Maggie, Rebecca und Hanna – die waren aber teils auch schon dabei).
import { esc } from './util.js';

export const NAMES = {
  laurin: 'Laurin', jesse: 'Jesse', henna: 'Henna', hanna: 'Hanna', uli: 'Uli',
  luna: 'Luna', elli: 'Elli', maggie: 'Maggie', rebecca: 'Rebecca', charly: 'Charly',
};
export const GROUP = Object.keys(NAMES);
export const CREW = ['laurin', 'jesse', 'henna', 'uli', 'luna', 'elli', 'charly'];
export const LEADER = 'laurin';

const key = (a, b) => [a, b].sort().join('+');
const norm = (n) => String(n || '').trim().toLowerCase();
export const nameOf = (id) => NAMES[id] || id;

// Besondere Verbindungen (beide Richtungen). label = was im Profil des anderen steht.
const BONDS = {
  [key('elli', 'charly')]: { icon: '💜', label: 'Besties' },
  [key('hanna', 'jesse')]: { icon: '💕', label: 'Ein Paar' },
  [key('henna', 'laurin')]: { icon: '🥩', label: 'Beste Freunde (mit Beef)' },
  [key('uli', 'jesse')]: { icon: '🤜🤛', label: 'Beste Freunde' },
  [key('rebecca', 'laurin')]: { icon: '🤝', label: 'Kam über Laurin' },
  [key('maggie', 'laurin')]: { icon: '🤝', label: 'Kam über Laurin' },
  [key('maggie', 'henna')]: { icon: '🤝', label: 'Kam über Henna' },
};
// Kennen sich noch nicht bzw. haben wenig miteinander zu tun
const STRANGERS = [key('maggie', 'hanna')];
// Maggie & Rebecca connecten am ehesten mit Uli, Jesse und Henna
const CONNECTS = ['maggie', 'rebecca'].flatMap((a) => ['uli', 'jesse', 'henna'].map((b) => key(a, b)));
const DISTANT = [key('luna', 'rebecca'), key('luna', 'maggie'), key('maggie', 'rebecca')];

export function bond(a, b) {
  a = norm(a); b = norm(b);
  if (!NAMES[a] || !NAMES[b] || a === b) return null;
  const k = key(a, b);
  if (BONDS[k]) return BONDS[k];
  if (STRANGERS.includes(k)) return { icon: '👋', label: 'Kennt ihr euch schon?' };
  if (CONNECTS.includes(k)) return { icon: '🤝', label: 'Ihr versteht euch' };
  if (CREW.includes(a) && CREW.includes(b)) return { icon: '🎪', label: 'JugendFEIER-Crew' };
  return null;
}

// Für die „Brücke bauen“-Quest: jemand, mit dem man sonst eher wenig macht
export function bridgeFor(me) {
  me = norm(me);
  const far = GROUP.filter((o) => o !== me && (DISTANT.includes(key(me, o)) || STRANGERS.includes(key(me, o))));
  if (far.length) return far;
  // sonst: jemand außerhalb der eigenen Ecke (Crew ↔ Nicht-Crew)
  const free = (o) => o !== me && !BONDS[key(me, o)] && !CONNECTS.includes(key(me, o));
  const other = GROUP.filter((o) => free(o) && CREW.includes(o) !== CREW.includes(me));
  return other.length ? other : GROUP.filter(free).reverse().slice(0, 3);
}

// ---------------------------------------------------------------- Duo-Quests
// Erscheinen bei beiden. title/text dürfen Funktionen sein: (ich, partner) => String
const DUO = [
  // Elli & Charly – Besties, Elli gerade in Amerika
  { pair: ['elli', 'charly'], id: 'duo-ec-call', cat: 'soziales', icon: '📹', points: 35, after: 1,
    title: 'Transatlantik-Call',
    text: (me, p) => `Facetime zwischen Magdeburg und Amerika: ${p} und du, mindestens 20 Minuten. Zeitverschiebung ausrechnen ist Teil der Quest 🌍` },
  { pair: ['elli', 'charly'], id: 'duo-ec-motiv', cat: 'leben', icon: '🎨', points: 40, after: 4,
    title: 'Gleiches Motiv, zwei Kontinente',
    text: (me, p) => `Ihr einigt euch auf ein Motiv, jede zeichnet/bastelt es für sich – dann zeigt ihr’s euch gleichzeitig. Kein Spicken!` },
  { pair: ['elli', 'charly'], id: 'duo-ec-post', cat: 'soziales', icon: '📮', points: 45, after: 10,
    title: 'Echte Post',
    text: (me, p) => `Schick ${p} was Echtes per Post: Karte, Zeichnung, Sticker. Über den Atlantik dauert’s – genau das macht es besonders.` },
  { pair: ['elli', 'charly'], id: 'duo-ec-kpop', cat: 'soziales', icon: '💜', points: 30, after: 6,
    title: (me) => (me === 'elli' ? 'Charly bekehren' : 'Elli zuliebe'),
    text: (me) => (me === 'elli'
      ? 'Schick Charly deinen liebsten Enhypen-Song – mit einem Satz, warum genau der. Mal sehen, ob sie ENGENE wird 😏'
      : 'Lass dir von Elli einen Enhypen-Song schicken, hör ihn komplett und schick ihr eine ehrliche Bewertung von 1–10 💜'),
    input: { label: 'Welcher Song – und wie war’s?', placeholder: 'z. B. Polaroid Love, 8/10 …', rows: 2 } },
  { pair: ['elli', 'charly'], id: 'duo-ec-plan', cat: 'soziales', icon: '🗓️', points: 35, after: 15,
    title: 'Wiedersehens-Plan',
    text: (me, p) => `Schreibt zusammen auf, was ihr als Allererstes macht, wenn Elli wieder da ist. Je konkreter, desto besser.`,
    input: { label: 'Euer Plan:', placeholder: 'Erst …, dann …', rows: 3 } },

  // Hanna & Jesse – ein Paar
  { pair: ['hanna', 'jesse'], id: 'duo-hj-date', cat: 'soziales', icon: '🕯️', points: 40, after: 2,
    title: 'Date ohne Handy',
    text: (me, p) => `Ein Abend mit ${p}, beide Handys weg (in eine Schublade, nicht nur umgedreht). Kora verzeiht euch die Pause 💕` },
  { pair: ['hanna', 'jesse'], id: 'duo-hj-kochen', cat: 'leben', icon: '🍝', points: 40, after: 6,
    title: 'Neues Rezept zu zweit',
    text: (me, p) => `Kocht zusammen etwas, das keiner von euch je gekocht hat. Wer abschmeckt, entscheidet ihr per Schere-Stein-Papier.`,
    input: { label: 'Was gab’s?', placeholder: 'Gericht + Urteil', rows: 2 } },
  { pair: ['hanna', 'jesse'], id: 'duo-hj-fotos', cat: 'soziales', icon: '📸', points: 35, after: 12,
    title: 'Unsere zehn Fotos',
    text: (me, p) => `Sucht zusammen eure zehn Lieblingsfotos von euch beiden raus – und erzählt euch zu jedem, warum.` },
  { pair: ['hanna', 'jesse'], id: 'duo-hj-ueberraschung', cat: 'soziales', icon: '🎁', points: 30, after: 18,
    title: 'Kleine Überraschung',
    text: (me, p) => `Überrasch ${p} mit einer Kleinigkeit. Kein Anlass nötig. Teuer verboten, kreativ erwünscht.` },

  // Henna & Laurin – beste Freunde mit Beef
  { pair: ['henna', 'laurin'], id: 'duo-hl-frieden', cat: 'soziales', icon: '🕊️', points: 30, after: 1,
    title: '24 Stunden Waffenstillstand',
    text: (me, p) => `Ein ganzer Tag ohne unnötigen Beef mit ${p}. Kleine Sticheleien zählen. Ja, auch die.` },
  { pair: ['henna', 'laurin'], id: 'duo-hl-kaffee', cat: 'soziales', icon: '☕', points: 25, after: 5,
    title: 'Friedenskaffee',
    text: (me, p) => `Gib ${p} einen Kaffee (oder Energy) aus. Ohne Hintergedanken. Okay, mit ein bisschen.` },
  { pair: ['henna', 'laurin'], id: 'duo-hl-auto', cat: 'struktur', icon: '🚗', points: 40, after: 3,
    title: (me) => (me === 'henna' ? 'Laurin muss mithelfen' : 'Dein altes Auto'),
    text: (me) => (me === 'henna'
      ? 'Es ist SEIN altes Auto. Hol dir von Laurin drei richtig gute Verkaufsfotos und einen Anzeigentext. Er schuldet dir das.'
      : 'Henna verkauft dein altes Auto. Mach ihr drei richtig gute Verkaufsfotos und einen Anzeigentext. Du schuldest ihr das.') },
  { pair: ['henna', 'laurin'], id: 'duo-hl-gericht', cat: 'soziales', icon: '⚖️', points: 35, after: 9,
    title: 'Der Beef vor Gericht',
    text: (me, p) => `Nächster Beef mit ${p}? Lasst jemand Unbeteiligten aus der Gruppe als Richter entscheiden. Das Urteil gilt. Kein Einspruch.`,
    input: { label: 'Worum ging’s – und wer hat gewonnen?', placeholder: 'Der Fall …', rows: 2 } },
  { pair: ['henna', 'laurin'], id: 'duo-hl-danke', cat: 'soziales', icon: '💬', points: 30, after: 20,
    title: 'Ehrlich jetzt',
    text: (me, p) => `Sag ${p} einmal ganz ohne Ironie, was du an der Freundschaft magst. Danach dürft ihr euch sofort wieder streiten.` },

  // Uli & Jesse – beste Freunde
  { pair: ['uli', 'jesse'], id: 'duo-uj-jam', cat: 'leben', icon: '🎸', points: 45, after: 4,
    title: 'Jam-Session',
    text: (me) => (me === 'uli'
      ? 'Bass vom Dad + Jesse = Band. Spielt zusammen irgendwas, und wenn’s nur drei Akkorde sind.'
      : 'Uli hat den Bass vom Dad. Du hast Gitarre/Klavier. Spielt zusammen irgendwas, und wenn’s nur drei Akkorde sind.') },
  { pair: ['uli', 'jesse'], id: 'duo-uj-fahrt', cat: 'struktur', icon: '🧑‍✈️', points: 35, after: 7,
    title: (me) => (me === 'uli' ? 'Jesse als Fahrprüfer' : 'Beifahrer bei Uli'),
    text: (me) => (me === 'uli'
      ? 'Nimm Jesse mit und lass dich streng, aber fair benoten. Blinker, Abstand, Kreisel – alles zählt.'
      : 'Fahr bei Uli mit und gib eine ehrliche Note. Streng, aber fair. Kora will Ergebnisse sehen.'),
    input: { label: 'Note und Begründung:', placeholder: 'z. B. 2-, „Kreisel war mutig“', rows: 2 } },
  { pair: ['uli', 'jesse'], id: 'duo-uj-dino', cat: 'wissen', icon: '🦖', points: 30, after: 11,
    title: 'Dino-Abend',
    text: (me, p) => `${me === 'uli' ? 'Zeig Jesse deine liebste Dino-Doku' : 'Lass dir von Uli seine liebste Dino-Doku zeigen'}. Snacks Pflicht, Kommentare erwünscht.` },
  { pair: ['uli', 'jesse'], id: 'duo-uj-bro', cat: 'soziales', icon: '🍕', points: 35, after: 16,
    title: 'Bro-Abend',
    text: (me, p) => `Nur ${p} und du. Pizza, Zocken, Quatsch reden – egal was, Hauptsache ohne Plan.` },

  // Rebecca & Laurin
  { pair: ['rebecca', 'laurin'], id: 'duo-rl-kaffee', cat: 'soziales', icon: '☕', points: 30, after: 5,
    title: 'Kaffee-Update',
    text: (me, p) => `Trefft euch auf einen Kaffee und erzählt euch ehrlich, was gerade bei euch los ist. Kein Smalltalk.` },
  // Maggie & Henna
  { pair: ['maggie', 'henna'], id: 'duo-mh-makeup', cat: 'leben', icon: '💄', points: 40, after: 4,
    title: (me) => (me === 'maggie' ? 'Make-up-Session mit Henna' : 'Make-up-Session mit Maggie'),
    text: (me) => (me === 'maggie'
      ? 'Henna sucht ihren Style. Du kannst Make-up. Eine Session, ein Look – Goth optional, Spaß Pflicht 🖤'
      : 'Maggie kann Make-up wie keine andere. Lass dir einen Look machen oder zeigen – Goth optional, Spaß Pflicht 🖤') },
  // Maggie & Laurin
  { pair: ['maggie', 'laurin'], id: 'duo-ml-witz', cat: 'soziales', icon: '👑', points: 25, after: 8,
    title: 'Witz-Duell',
    text: (me, p) => `Drei Witze, ${p} gegen dich. ${me === 'maggie' ? 'Söder-Witze erlaubt 👑' : 'Achtung, Maggie hat Söder-Witze 👑'}. Wer zuerst lacht, gibt einen aus.` },
  // Rebecca & Uli – Lehrerin trifft Fahrstil
  { pair: ['rebecca', 'uli'], id: 'duo-ru-note', cat: 'struktur', icon: '📝', points: 30, after: 12,
    title: (me) => (me === 'rebecca' ? 'Ulis Fahrstil benoten' : 'Rebecca benotet dich'),
    text: (me) => (me === 'rebecca'
      ? 'Du bist Lehrerin. Uli fährt Auto. Fahr einmal mit und schreib ihm ein ehrliches Zeugnis – mit Randbemerkungen.'
      : 'Rebecca ist Lehrerin. Lass sie einmal mitfahren und dir ein Zeugnis schreiben. Mit Randbemerkungen. Viel Glück.'),
    input: { label: 'Das Zeugnis:', placeholder: 'Note + Bemerkung', rows: 2 } },
  // Luna & Charly – beide noch in der Schule
  { pair: ['luna', 'charly'], id: 'duo-lc-lernen', cat: 'wissen', icon: '📚', points: 30, after: 6,
    title: 'Lern-Date',
    text: (me, p) => `Lernt zusammen – Call oder in echt, 45 Minuten, Handy nur für den Timer. ${me === 'charly' ? 'Du hast Abi-Erfahrung, Luna profitiert.' : 'Charly ist schon kurz vorm Abi – frag sie aus!'}` },
  // Maggie & Hanna – kennen sich noch nicht
  { pair: ['maggie', 'hanna'], id: 'duo-mh-hallo', cat: 'soziales', icon: '👋', points: 30, after: 20,
    title: (me, p) => `Hallo, ${p}!`,
    text: (me, p) => `Du und ${p} – ihr seid die zwei in der Gruppe, die sich noch nicht kennen. Schreib ${p} einfach mal Hallo. Kora findet, ihr würdet euch mögen.` },
];

// ---------------------------------------------------------------- Crew & Gruppe
// who: 'crew' | 'all' | Funktion(me) → true/false. title/text wie oben (me) => …
const GROUP_QUESTS = [
  { who: (me) => CREW.includes(me) && me !== LEADER, id: 'crew-lob', cat: 'soziales', icon: '🎪', points: 25, after: 3,
    title: 'Lob an den Chef',
    text: 'Laurin hält bei der JugendFEIER so halb den Laden zusammen. Sag ihm einmal konkret, was er gut gemacht hat. Er wird es leugnen.' },
  { who: (me) => me === LEADER, id: 'crew-danke', cat: 'soziales', icon: '🎪', points: 40, after: 3,
    title: 'Danke an die Crew',
    text: 'Schreib jedem aus der JugendFEIER-Crew einen Satz, was du an ihm oder ihr schätzt. Ein Gruppenleiter-Move.' },
  { who: 'crew', id: 'crew-foto', cat: 'soziales', icon: '📷', points: 35, after: 8,
    title: 'Crew-Foto',
    text: 'Beim nächsten JugendFEIER-Einsatz: ein Foto mit möglichst vielen aus der Crew. Grimassen erlaubt.' },
  { who: 'crew', id: 'crew-idee', cat: 'wissen', icon: '💡', points: 30, after: 13,
    title: 'Idee für die nächste JugendFEIER',
    text: 'Schreib eine Idee auf, die die nächste JugendFEIER besser machen würde – und erzähl sie Laurin.',
    input: { label: 'Deine Idee:', placeholder: 'Was wäre cool?', rows: 3 } },
  { who: (me) => me === LEADER, id: 'crew-abend', cat: 'soziales', icon: '🍻', points: 50, after: 22,
    title: 'Crew-Abend',
    text: 'Organisier einen Abend für die Crew – und lad Maggie, Rebecca und Hanna gleich mit ein. Mehr Leute, mehr Chaos.' },
  { who: (me) => !CREW.includes(me), id: 'crew-gast', cat: 'soziales', icon: '🎟️', points: 35, after: 14,
    title: 'Mal bei der JugendFEIER vorbeischauen',
    text: 'Fast alle aus der Gruppe arbeiten bei der JugendFEIER Magdeburg. Schau beim nächsten Mal vorbei oder hilf mit – die freuen sich.' },
  { who: 'all', id: 'grp-zehn', cat: 'soziales', icon: '🔟', points: 80, after: 30,
    title: 'Alle zehn auf einem Foto',
    text: 'Laurin, Jesse, Henna, Hanna, Uli, Luna, Elli, Maggie, Rebecca, Charly. Ein Foto. Alle drauf. (Elli darf per Bildschirm dabei sein.)' },
  { who: 'all', id: 'grp-komplimente', cat: 'soziales', icon: '💌', points: 45, after: 17,
    title: 'Neun Komplimente',
    text: 'Schreib allen neun anderen aus der Gruppe je ein ehrliches Kompliment. Auch denen, mit denen du sonst wenig schreibst.' },
  { who: 'all', id: 'grp-bruecke', cat: 'soziales', icon: '🌉', points: 35, after: 10,
    title: 'Brücke bauen',
    text: (me) => {
      const b = bridgeFor(me).map(nameOf);
      const list = b.length > 1 ? `${b.slice(0, -1).join(', ')} oder ${b.at(-1)}` : b[0] || 'jemand Neues';
      return `Mach was mit jemandem aus der Gruppe, mit dem du sonst eher wenig zu tun hast – zum Beispiel ${list}. Ein Kaffee, ein Call, eine Nachricht reicht.`;
    } },
  { who: (me) => me === 'luna', id: 'grp-luna-rat', cat: 'soziales', icon: '🧭', points: 30, after: 5,
    title: 'Frag die Großen',
    text: 'Du bist die Jüngste – nutz das aus. Frag Laurin, Henna oder Rebecca um einen ehrlichen Rat zu etwas, das dich gerade beschäftigt.' },
];

const resolve = (v, me, p) => (typeof v === 'function' ? v(me, p) : v);

// Alle Duo-, Crew- und Gruppen-Quests für diese Person (als normale Quest-Objekte)
export function groupQuestsFor(name) {
  const me = norm(name);
  if (!NAMES[me]) return [];
  const duo = DUO.filter((d) => d.pair.includes(me)).map((d) => {
    const partner = d.pair.find((x) => x !== me);
    const p = nameOf(partner);
    return { ...d, with: partner, title: resolve(d.title, me, p), text: resolve(d.text, me, p) };
  });
  const grp = GROUP_QUESTS.filter((q) => (q.who === 'all' ? true : q.who === 'crew' ? CREW.includes(me) : q.who(me))).map((q) => ({
    ...q,
    crew: q.id.startsWith('crew-'),
    title: resolve(q.title, me),
    text: resolve(q.text, me),
  }));
  return [...duo, ...grp];
}

// Kleines Etikett an der Quest-Karte: „mit Charly“ / „Crew“
export function questTag(q) {
  if (q.with) return `<span class="pq-with">👯 mit ${esc(nameOf(q.with))}</span>`;
  if (q.crew) return '<span class="pq-with">🎪 JugendFEIER</span>';
  return '';
}


// ---------------------------------------------------------------- Kora erzählt über die Crew
const FACTS = {
  laurin: ['Du bist so halb der Chef von allen. Inoffiziell. Aber alle wissen es 🎪', 'Henna und du: beste Freunde. Mit Beef. Täglich. Ich hab aufgehört zu zählen 🥩', 'Rebecca und Maggie kennen die Gruppe wegen dir. Du bist quasi das Portal 🌀'],
  jesse: ['Uli ist dein bester Freund. Das ist offiziell, ich hab’s in den Chroniken nachgelesen 🤜🤛', 'Hanna und du – Kora shippt das sehr 💕', 'Uli hat einen Bass, du hast Gitarre und Klavier. Ich sag ja nur: Band? 🎸'],
  hanna: ['Jesse und du – Kora shippt das sehr 💕', 'Es gibt genau eine Person in der Gruppe, die du noch nicht kennst: Maggie. Goth-Queen, Make-up-Profi, Söder-Fan. Spannend, oder? 🖤', 'Fast alle hier arbeiten bei der JugendFEIER. Du warst auch schon mal dabei, oder? 🎪'],
  henna: ['Laurin und du: beste Freunde, die sich gern mal unnötig zoffen. Klassiker 🥩', 'Maggie ist wegen dir und Laurin in der Gruppe. Gute Wahl übrigens 🖤', 'Maggie kann Make-up. Du suchst deinen Style. Ich sag ja nur … 💄'],
  uli: ['Jesse ist dein bester Freund. Hat er mir selbst erzählt. Mehrfach 🤜🤛', 'Rebecca ist Lehrerin. Lass sie bloß nie bei dir mitfahren. Oder doch – für die Wissenschaft 📝🚗', 'Jesse hat Gitarre, du hast den Bass vom Dad. Das schreit nach Jam-Session 🎸'],
  luna: ['Du bist die Jüngste in der Gruppe. Heißt auch: Du hast die meiste Zeit, alle zu überholen 😏', 'Charly ist auch noch in der Schule – Lern-Buddy-Alarm 📚', 'Rebecca und Maggie kennst du noch nicht so gut. Beide sind witziger, als sie aussehen. Versprochen.'],
  elli: ['Charly ist deine Bestie – auch über den Atlantik 💜', 'Die halbe Gruppe arbeitet bei der JugendFEIER. Die vermissen dich da, glaub mir 🎪', 'Hat Charly eigentlich schon einen Enhypen-Bias? Das muss geklärt werden 💜'],
  maggie: ['Du bist über Laurin und Henna reingekommen. Gute Leute, die zwei. Meistens 🥩', 'Hanna ist die Einzige, die du noch nicht kennst. Sie ist mit Jesse zusammen – sag mal Hallo 👋', 'Henna sucht gerade ihren Style. Du kannst Make-up. Ich sag ja nur 💄'],
  rebecca: ['Du bist über Laurin in die Gruppe gekommen. Seine beste Entscheidung bisher, ehrlich 🤝', 'Uli fährt Auto. Du bist Lehrerin. Du weißt, was zu tun ist 📝', 'Fast alle arbeiten bei der JugendFEIER – Laurin ist da so halb der Chef 🎪'],
  charly: ['Elli ist deine Bestie – auch wenn gerade ein Ozean dazwischen ist 💜', 'Luna ist auch noch in der Schule. Lern-Date? 📚', 'Elli hört Enhypen. Viel. Frag sie mal nach ihrem Bias – aber nimm dir Zeit 💜'],
};

let lastFact = null; // nicht zweimal hintereinander dasselbe
export function crewFact(name) {
  const me = norm(name);
  const list = FACTS[me] || ['Die Gruppe ist zu zehnt: Laurin, Jesse, Henna, Hanna, Uli, Luna, Elli, Maggie, Rebecca und Charly 👥'];
  const pool = list.length > 1 ? list.filter((t) => t !== lastFact) : list;
  lastFact = pool[Math.floor(Math.random() * pool.length)];
  return lastFact;
}
