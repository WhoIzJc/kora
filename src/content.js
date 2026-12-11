// Große Inhalts-Datenbank für Kora: Fakten, Motivation, Witze, Rätsel, Sprüche nach Tag/Zeit/Saison,
// besondere Tage und Erinnerungen an deine Antworten. Plus Auswahl-Logik (frisch, aber stabil pro Tag).
import { QUESTIONS } from './content-questions.js';
import { CHATS } from './content-chats.js';
import { dayKey } from './store.js';
import { activeDays } from './profiles.js';
import { esc } from './util.js';

export { QUESTIONS, CHATS };

// ---------- Zufall: stabil pro Tag (kein Flackern beim Neuzeichnen) ----------
function hash(s) {
  let h = 2166136261;
  for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}
export const pickDay = (list, salt = '') => list[hash(dayKey() + salt) % list.length];

// ---------- Quokka-Fakten ----------
export const FACTS = [
  { mood: 'starry', text: 'Quokkas leben vor allem auf Rottnest Island vor Perth in Westaustralien. Traumhaft da! 🏝️' },
  { mood: 'grumpy', text: 'Rottnest heißt „Rattennest“ – ein holländischer Seefahrer hielt uns für große Ratten. Frechheit! 😤' },
  { mood: 'love', text: 'Wir sind Beuteltiere, wie Kängurus. Unsere Babys heißen Joeys und wachsen im Beutel auf.' },
  { mood: 'cheer', text: 'Wegen unseres Lächelns nennt man uns „das glücklichste Tier der Welt“. Stimmt ja auch 😄' },
  { mood: 'surprised', text: 'Wir können ziemlich lange ohne zu trinken auskommen – viel Wasser holen wir uns aus Pflanzen.' },
  { mood: 'question', text: 'Bitte nie Quokkas füttern oder anfassen – auf Rottnest ist das sogar verboten. Selfies aus der Ferne sind okay 📸' },
  { mood: 'wink', text: 'Wir sind ungefähr so groß wie eine Hauskatze und wiegen 2,5 bis 5 Kilo. Klein, aber oho!' },
  { mood: 'jump', text: 'Wir hüpfen wie Kängurus – nur kleiner und mit mehr Stil 😎' },
  { mood: 'calm', text: 'Quokkas sind vor allem nachts unterwegs. Tagsüber dösen wir gern im Schatten von Büschen.' },
  { mood: 'surprised', text: 'Wir können auf Bäume klettern! Nicht elegant, aber wir kommen an die guten Blätter 🌿' },
  { mood: 'love', text: 'Ein Quokka-Baby bleibt etwa sechs Monate im Beutel seiner Mama. Kuschelig!' },
  { mood: 'starry', text: 'Auf Rottnest leben über 10.000 Quokkas – und nur ein paar hundert Menschen.' },
  { mood: 'question', text: 'Unser wissenschaftlicher Name ist Setonix brachyurus. Klingt wie ein Zauberspruch, oder? 🪄' },
  { mood: 'cheer', text: 'Wir sind Pflanzenfresser: Gräser, Blätter, Rinde, manchmal Sukkulenten. Erdbeeren sind mein privates Hobby 🍓' },
  { mood: 'wink', text: 'Wir kauen unser Essen zweimal – wir würgen es hoch und kauen nochmal. Sorry, du hast gefragt 🙈' },
  { mood: 'calm', text: 'Quokkas leben in kleinen Gruppen und teilen sich Schlafplätze im Gebüsch.' },
  { mood: 'surprised', text: 'Auf dem australischen Festland gibt’s auch Quokkas, aber nur wenige – Füchse und Katzen machen es uns schwer.' },
  { mood: 'love', text: 'Wir können bis zu zehn Jahre alt werden. Ich hab also noch viele Quests mit dir vor 💛' },
  { mood: 'starry', text: 'Unsere Schwänze helfen uns beim Gleichgewicht, wenn wir hüpfen. Eingebaute Balance-Stange!' },
  { mood: 'grumpy', text: 'Wir gelten als „gefährdet“. Darum: Natur schützen ist auch Quokka-Schutz 🌍' },
  { mood: 'cheer', text: 'Auf Rottnest gibt’s keine Autos – nur Fahrräder und Busse. Sehr Quokka-freundlich 🚲' },
  { mood: 'question', text: 'Quokka-Mamas können eine Schwangerschaft „pausieren“, wenn die Zeiten schwer sind. Natur ist verrückt.' },
  { mood: 'wink', text: 'Wir haben runde Ohren und ein Plüschfell. Wissenschaftlich korrekt: zum Knuddeln (aber bitte nicht machen) 😄' },
  { mood: 'jump', text: 'Im Sommer, wenn’s heiß ist, suchen wir uns kühle Plätze und bewegen uns kaum. Energiesparmodus aktiviert!' },
];

// ---------- Motivation ----------
export const MOTIVATION = [
  'Jeder Punkt heute ist ein Punkt mehr als gestern!',
  'Du musst nicht perfekt sein – nur dranbleiben.',
  'Kleine Quests, große Wirkung 🌱',
  'Auch ich hab mal ganz klein angefangen – als winziges Joey im Beutel!',
  'Heute ein bisschen besser als gestern. Mehr braucht’s nicht.',
  'Dein zukünftiges Ich wird dir für heute danken 💛',
  'Anfangen ist der schwerste Teil. Danach rollt’s 🛼',
  'Zwei Minuten zählen. Fang einfach an.',
  'Du bist weiter, als du denkst 🗺️',
  'Langsam ist auch eine Geschwindigkeit 🐢',
  'Erst machen, dann fühlen. Die Motivation kommt beim Tun!',
  'Ein voller Kreis fängt mit einem einzigen Punkt an ⭕',
  'Du hast schon so viele schwere Tage geschafft. Der heute ist auch machbar.',
  'Fortschritt, nicht Perfektion ✨',
  'Wenn’s schwer ist, mach’s kleiner. Nicht aufhören – kleiner machen.',
  'Ich glaub an dich. Felsenfest. Quokka-Ehrenwort 🐾',
  'Heute ist ein guter Tag für eine kleine Heldentat 🦸',
  'Dein Körper kann mehr, als dein Kopf manchmal glaubt 💪',
  'Pausen sind keine Niederlage – sie sind Teil vom Plan.',
  'Du sammelst nicht nur Punkte, sondern Beweise, dass du’s kannst.',
  'Mach es für das Gefühl danach 😌',
  'Ein bisschen ist unendlich viel mehr als gar nichts.',
  'Wer langsam geht, kommt auch an. Meistens entspannter 🌿',
  'Sei heute die Person, über die du morgen stolz bist.',
  'Disziplin ist, sich selbst zu mögen – auch wenn man keine Lust hat.',
  'Kein Mensch ist jeden Tag motiviert. Die Coolen machen trotzdem eine Kleinigkeit 😎',
  'Deine Serie glaubt an dich 🔥',
  'Erledigt ist besser als perfekt.',
  'Das hier ist dein Spiel. Und du bist die Hauptfigur 🎮',
  'Nimm dir die Zeit, die du brauchst. Aber nimm sie dir 💛',
  'Jede Quest ist ein kleines Geschenk an dich selbst 🎁',
  'Du musst nicht alles fühlen, um es zu tun.',
  'Stell dir vor, wie gut sich der volle Kreis heute Abend anfühlt ⭕✨',
  'Heute zählt. Du zählst.',
];

// ---------- Witze ----------
export const JOKES = [
  { q: 'Was macht ein Quokka am Computer?', a: 'Er hüpft von Tab zu Tab 🦘💻' },
  { q: 'Warum können Geister so schlecht lügen?', a: 'Weil man durch sie hindurchsieht 👻' },
  { q: 'Was ist grün und klopft an die Tür?', a: 'Ein Klopfsalat 🥬' },
  { q: 'Was sagt ein großer Stift zu einem kleinen Stift?', a: '„Wachs-mal-stift!“ ✏️' },
  { q: 'Wie nennt man einen Quokka ohne Lächeln?', a: 'Unmöglich. Gibt’s nicht 😁' },
  { q: 'Warum gehen Ameisen nicht in die Kirche?', a: 'Weil sie In-sekten sind 🐜' },
  { q: 'Was ist orange und läuft durch den Wald?', a: 'Eine Wanderine 🍊' },
  { q: 'Was macht ein Pirat am Computer?', a: 'Er drückt die Enter-Taste 🏴‍☠️' },
  { q: 'Warum wird die Tomate rot?', a: 'Weil sie das Salatdressing gesehen hat 🍅🙈' },
  { q: 'Wie heißt ein Bumerang, der nicht zurückkommt?', a: 'Stock 🪵' },
  { q: 'Was sagt der Mathe-Lehrer zum Quokka?', a: '„Du bist ja ein Beutel-rechner!“ 🧮' },
  { q: 'Treffen sich zwei Magneten. Sagt der eine:', a: '„Was soll ich heute bloß anziehen?“ 🧲' },
  { q: 'Was ist ein Keks unter einem Baum?', a: 'Ein schattiges Plätzchen 🍪🌳' },
  { q: 'Warum können Seeräuber keinen Kreis berechnen?', a: 'Weil sie Pi raten 🏴‍☠️' },
  { q: 'Was ist weiß und stört beim Essen?', a: 'Eine Lawine 🏔️' },
  { q: 'Was macht ein Clown im Büro?', a: 'Faxen 🤡' },
  { q: 'Wie nennt man ein verschwundenes Rind?', a: 'Oxford 🐂' },
  { q: 'Warum trinken Mäuse keinen Alkohol?', a: 'Weil sie Angst vor dem Kater haben 🐭' },
  { q: 'Was ist das Lieblingsessen von Geistern?', a: 'Spuk-hetti 👻🍝' },
  { q: 'Was macht ein Känguru, wenn es Schluckauf hat?', a: 'Es hüpft trotzdem weiter – wie ich! 🦘' },
  { q: 'Welcher Bus fährt über den Ozean?', a: 'Kolumbus ⛵' },
  { q: 'Was sitzt auf einem Baum und winkt?', a: 'Ein Huhu 🦉' },
  { q: 'Warum sind Fische so schlecht in Mathe?', a: 'Weil sie nur bis Fisch-zehn zählen können 🐟' },
  { q: 'Was sagt ein Quokka, wenn er ein Foto will?', a: '„Cheese! Äh … Erdbeere!“ 🍓📸' },
  { q: 'Wie nennt man einen Quokka, der Sport macht?', a: 'Einen Hüpf-Athleten 🏅' },
];

// ---------- Rätsel ----------
export const RIDDLES = [
  { q: 'Je mehr du wegnimmst, desto größer wird es. Was ist es?', a: 'Ein Loch 🕳️' },
  { q: 'Was hat Hände, aber kann nicht klatschen?', a: 'Eine Uhr ⏰' },
  { q: 'Was wird nasser, je mehr es trocknet?', a: 'Ein Handtuch 🧺' },
  { q: 'Was gehört dir, wird aber von anderen viel öfter benutzt?', a: 'Dein Name 🏷️' },
  { q: 'Was ist so zerbrechlich, dass es zerbricht, sobald man seinen Namen sagt?', a: 'Die Stille 🤫' },
  { q: 'Was kann reisen, bleibt aber immer in der Ecke?', a: 'Eine Briefmarke ✉️' },
  { q: 'Ich habe Städte, aber keine Häuser, Wälder, aber keine Bäume, Wasser, aber keine Fische. Was bin ich?', a: 'Eine Landkarte 🗺️' },
  { q: 'Was geht hoch und runter, bewegt sich aber nicht?', a: 'Eine Treppe 🪜' },
  { q: 'Was hat einen Hals, aber keinen Kopf?', a: 'Eine Flasche 🍾' },
  { q: 'Was kann man brechen, ohne es anzufassen?', a: 'Ein Versprechen 🤞' },
  { q: 'Was ist immer vor dir, aber du kannst es nie sehen?', a: 'Die Zukunft ✨' },
  { q: 'Welcher Monat hat 28 Tage?', a: 'Alle! 📅' },
  { q: 'Was hat Zähne, aber beißt nicht?', a: 'Ein Kamm 🪮' },
  { q: 'Was kommt einmal in jeder Minute vor, zweimal in jedem Moment, aber nie in tausend Jahren?', a: 'Der Buchstabe M 🔤' },
  { q: 'Ich bin leicht wie eine Feder, aber selbst der Stärkste kann mich nicht lange halten. Was bin ich?', a: 'Der Atem 🌬️' },
  { q: 'Was hat ein Auge, kann aber nicht sehen?', a: 'Eine Nadel 🪡' },
  { q: 'Was läuft, hat aber keine Beine?', a: 'Wasser – oder die Nase bei Schnupfen 🤧' },
  { q: 'Was ist schwarz, wenn du es kaufst, rot, wenn du es benutzt, und grau, wenn du es wegwirfst?', a: 'Grillkohle 🔥' },
];

// ---------- Sprüche nach Wochentag (0 = Sonntag) ----------
const WEEKDAY = [
  ['Sonntag! Heute darf’s gemütlich sein – eine kleine Quest reicht 😌', 'Sonntagsmodus: Decke, Tee und vielleicht ein Spaziergang? 🍵', 'Sonntag ist perfekt, um die Woche vorzubereiten. Tomorrow-Me sagt danke 📝', 'Lazy Sunday? Ich bin dabei. Aber ein bisschen Bewegung tut gut 🚶'],
  ['Montag! Neue Woche, neuer Kreis. Wir rocken das 💪', 'Montag ist nur ein Tag. Und du bist stärker als ein Tag 😎', 'Neuer Wochenstart – das Scoreboard ist wieder offen 👀', 'Montagsmotivation: Eine Quest, dann ein Kaffee. Oder umgekehrt ☕'],
  ['Dienstag – der unterschätzteste Tag der Woche 🌱', 'Dienstag! Gestern war der Anfang, heute rollt’s', 'Dienstag ist perfekt für eine kleine Struktur-Quest 🧹'],
  ['Mittwoch – Bergfest! Halbzeit, weiter so ⛰️', 'Mitte der Woche: Zeit für eine kleine Belohnung? 🍓', 'Mittwoch! Wie läuft’s im Scoreboard? 👀'],
  ['Donnerstag – fast geschafft! 🏁', 'Donnerstag ist der Freitag vom Freitag 😄', 'Donnerstag: Noch einmal Gas geben, dann Wochenende!'],
  ['FREITAG! 🎉 Noch ein paar Quests und dann Wochenende!', 'Freitag – der Tag, an dem alles ein bisschen leichter ist 😎', 'Freitagsenergie! Wie wär’s mit einem Dance Break? 💃', 'Freitag! Wer holt sich diese Woche den Sieg im Scoreboard? 🏆'],
  ['Samstag! Ausschlafen erlaubt 😴', 'Samstag – Zeit für Abenteuer oder für die Couch. Beides okay!', 'Wochenende! Vielleicht heute mal was ganz Neues ausprobieren? 🎢', 'Samstag: Perfekt für Into the Wild – eine neue Strecke laufen 🏃'],
];

// ---------- Sprüche nach Tageszeit ----------
const TIME = {
  morning: ['Guten Morgen! Ein Glas Wasser zum Start? 💧', 'Morgen! Die Sonne ist auch schon wach ☀️', 'Na, schon wach? Ich brauch noch einen Moment 🥱', 'Guten Morgen! Wie wär’s mit kurz Dehnen zum Wachwerden? 🧘', 'Frühstück nicht vergessen, ja? 🥐'],
  noon: ['Mittagszeit! Hast du schon gegessen? 🍽️', 'Mittagstief? Ein paar Squats wecken auf 🦵', 'Halbzeit für heute – wie läuft’s?', 'Kurz raus an die frische Luft? 🌤️'],
  afternoon: ['Nachmittags-Snack-Zeit! Vielleicht Obst? 🍎', 'Der Nachmittag ist perfekt für eine Quest 💪', 'Kleiner Energie-Boost gefällig? Tanz zu einem Lied! 💃', 'Noch ganz viel Tag übrig – was machen wir draus?'],
  evening: ['Guten Abend! Zeit für was Ruhiges? 🌙', 'Abends noch eine kleine Quest – dann Feierabend 🛋️', 'Wie war dein Tag? Erzähl’s deinem Journal 📓', 'Abendroutine: Zähne, Wasser, Handy weg 😴', 'Der Tag ist fast rum. Kleiner Endspurt für den Kreis? ⭕'],
};

// ---------- Sprüche nach Monat (0 = Januar) ----------
const MONTH = [
  ['Januar – neues Jahr, neue Quests ❄️', 'Im Januar ist alles grau? Dann bringen wir Farbe rein 🎨'],
  ['Februar – kurz, kalt, aber wir halten durch 💪', 'Februar! Bald wird’s heller, versprochen 🌤️'],
  ['März – der Frühling klopft an 🌷', 'Die ersten Blumen sind da! Schon gesehen? 🌼'],
  ['April, April – das Wetter macht, was es will 🌦️', 'Frühling! Perfekt für einen Spaziergang 🌸'],
  ['Mai – alles blüht, alles summt 🐝', 'Im Mai draußen sein ist Pflicht 🌳'],
  ['Juni – lange Abende, warme Luft ☀️', 'Sommeranfang! Eis zählt als Obst, oder? 🍦'],
  ['Juli – Sommer pur! Viel trinken nicht vergessen 💧', 'Heiß heute? Ich lieg im Schatten wie zu Hause 😎'],
  ['August – Sommerferien-Gefühle 🏖️', 'August: Sonne tanken für den Winter ☀️'],
  ['September – der Sommer sagt langsam Tschüss 🍁', 'Neue Saison, neue Gewohnheiten – September ist perfekt dafür'],
  ['Oktober – Kuschelpulli-Zeit 🍂', 'Blätter sammeln, Kürbis essen, Tee trinken 🎃'],
  ['November – grau draußen, gemütlich drinnen 🕯️', 'Im November brauchen wir extra viel Licht und Liebe 💛'],
  ['Dezember – Lichter überall ✨', 'Dezember! Bald ist Weihnachten 🎄'],
];

// ---------- Besondere Tage (MM-TT) ----------
const SPECIAL_DAYS = {
  '01-01': { mood: 'starry', text: 'FROHES NEUES JAHR! 🎆 Auf ein Jahr voller kleiner Siege – zusammen!' },
  '02-14': { mood: 'love', text: 'Valentinstag! 💕 Sag heute jemandem, dass du ihn magst. Mich zählst du doch auch, oder? 🥹' },
  '03-20': { mood: 'cheer', text: 'Frühlingsanfang! 🌷 Die Tage werden länger – mehr Zeit für Quests!' },
  '04-01': { mood: 'wink', text: 'Ich hab heute 1000 Punkte für dich gesammelt! … April, April 😜' },
  '05-04': { mood: 'starry', text: 'May the 4th be with you! ✨ Möge die Macht mit deinen Quests sein.' },
  '06-21': { mood: 'cheer', text: 'Längster Tag des Jahres! ☀️ So viel Tageslicht – nutzen wir’s!' },
  '08-13': { mood: 'jump', text: 'Heute ist Linkshänder-Tag! Versuch mal, mit links Zähne zu putzen 😄' },
  '09-22': { mood: 'calm', text: 'Herbstanfang 🍂 Zeit für Tee, Decken und neue Gewohnheiten.' },
  '10-03': { mood: 'cheer', text: 'Feiertag! Gönn dir heute was Schönes 🎉' },
  '10-31': { mood: 'surprised', text: 'Happy Halloween! 🎃 Ich verkleide mich als … Quokka. Gruselig, oder? 👻' },
  '11-11': { mood: 'jump', text: 'Elf Uhr elf am Elften Elften – Helau und Alaaf! 🎭' },
  '12-06': { mood: 'love', text: 'Nikolaus! 🎅 Hast du deine Stiefel geputzt? Ich hab dir eine imaginäre Erdbeere reingelegt 🍓' },
  '12-21': { mood: 'calm', text: 'Kürzester Tag des Jahres. Ab morgen wird’s wieder heller 🌅' },
  '12-24': { mood: 'starry', text: 'Frohe Weihnachten! 🎄✨ Ich hoffe, du hast einen warmen, schönen Abend.' },
  '12-25': { mood: 'love', text: 'Erster Weihnachtstag! 🎁 Heute zählt Plätzchen essen als Quest. Hab ich entschieden.' },
  '12-26': { mood: 'calm', text: 'Zweiter Weihnachtstag – Reste essen und ausruhen 😌' },
  '12-31': { mood: 'jump', text: 'Silvester! 🎆 Was war dein schönster Moment dieses Jahr?' },
};

export function specialToday(d = new Date()) {
  const k = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return SPECIAL_DAYS[k] || null;
}

// Advent: Kora zählt bis Weihnachten runter
export function adventLine(d = new Date()) {
  if (d.getMonth() !== 11 || d.getDate() > 23) return null;
  const left = 24 - d.getDate();
  return { mood: 'starry', text: `Noch ${left} ${left === 1 ? 'Tag' : 'Tage'} bis Weihnachten! 🎄 Hast du schon Plätzchen gegessen?` };
}

export function flavorLine(seed = '') {
  const d = new Date();
  const h = d.getHours();
  const part = h < 11 ? 'morning' : h < 14 ? 'noon' : h < 18 ? 'afternoon' : 'evening';
  const pool = [...WEEKDAY[d.getDay()], ...TIME[part], ...MONTH[d.getMonth()]];
  return pool[hash(dayKey() + seed + h) % pool.length];
}

// ---------- Erinnerungen an deine Antworten ----------
const MEMORY = {
  food: (v) => `Ich hab dran gedacht, dass du am liebsten ${v} isst. Gönn dir heute mal wieder 😋`,
  season: (v) => `Du hast mal gesagt, ${v} ist deine Jahreszeit. Ich denk jedes Mal dran 🌿`,
  chronotype: (v) => (v === 'Nachteule' ? 'Für eine Nachteule bist du heute aber schon früh dabei 🦉' : `${v} wie du – ich bin beeindruckt 🌅`),
  drink: (v) => `Zeit für einen ${v === 'was Kaltes' ? 'kühlen Drink' : v}? Ich trink in Gedanken mit ☕`,
  animal: (v) => `Ich hab mir vorgestellt, wie du als ${v} aussiehst. Süß 😄`,
  power: (v) => `Wenn du heute ${v} hättest – was würdest du zuerst machen? 😏`,
  music: (v) => `Lust auf ${v}? Mach dir ein Lied an und los geht’s 🎶`,
  snack: (v) => `Heute schon ${v} gehabt? Nach einer Quest schmeckt’s doppelt gut 😋`,
  travel: (v) => `Ich träum grad davon, mit dir ${v} zu reisen ✈️`,
  icecream: (v) => `${v}-Eis als Belohnung für den vollen Kreis? Klingt nach einem Plan 🍦`,
  recharge: (v) => `Vergiss nicht: ${v} lädt deine Akkus auf. Plan dir heute was davon ein 🔋`,
  stress: (v) => `Falls es heute zu viel wird: Du hast mal gesagt, ${v} hilft dir. Ich erinner dich nur 💛`,
  habit: (v) => `Kleine Erinnerung an dein Ziel: ${v}. Heute ein kleiner Schritt? 🌱`,
  learn: (v) => `Du wolltest doch ${v} lernen! 10 Minuten heute? 🎯`,
  dream: (v) => `Dein Traum war: ${v}. Jeder kleine Schritt bringt dich näher ✨`,
  strength: (v) => `Vergiss nie deine Stärke: ${v}. Ich seh das jeden Tag 💛`,
};

export function memoryLine(state, seed = '') {
  const facts = state.facts || {};
  const keys = Object.keys(facts).filter((k) => MEMORY[k] && facts[k]);
  if (!keys.length) return null;
  const k = keys[hash(dayKey() + seed + 'mem') % keys.length];
  return { mood: 'love', text: MEMORY[k](esc(String(facts[k]))) };
}

// ---------- Frage des Tages ----------
const tierFor = (state) => {
  const d = activeDays(state);
  return d >= 15 ? 2 : d >= 5 ? 1 : 0;
};
const answered = (state) => new Set(Object.values(state.qotd || {}).map((x) => x.q));

// Eine noch unbeantwortete Frage, stabil pro Tag (extra = weitere Frage am selben Tag)
export function questionFor(state, extra = 0) {
  const tier = tierFor(state);
  const done = answered(state);
  let pool = QUESTIONS.filter((q) => q.tier <= tier && !done.has(q.id));
  if (!pool.length) pool = QUESTIONS.filter((q) => q.tier <= tier); // alles beantwortet → von vorn
  // Neu freigeschaltete Stufe bevorzugen
  const top = pool.filter((q) => q.tier === tier);
  const list = top.length && hash(dayKey() + 'tier') % 2 ? top : pool;
  return list[hash(`${dayKey()}-q-${extra}`) % list.length];
}

export const qotdToday = (state) => (state.qotd || {})[dayKey()] || null;

export function answerQuestion(state, q, index) {
  const o = q.options[index];
  if (!o) return null;
  state.qotd = state.qotd || {};
  const key = state.qotd[dayKey()] ? `${dayKey()}#${Object.keys(state.qotd).length}` : dayKey();
  state.qotd[key] = { q: q.id, a: index };
  if (q.key && o.v) {
    state.facts = state.facts || {};
    state.facts[q.key] = o.v;
  }
  return o;
}

// ---------- Gespräche ----------
export function nextChat(state) {
  const days = activeDays(state);
  const seen = new Set(state.chatsSeen || []);
  const open = CHATS.filter((c) => c.day <= days);
  const fresh = open.filter((c) => !seen.has(c.id));
  if (fresh.length) {
    // die ältesten freigeschalteten zuerst, unter gleich alten zufällig
    const minDay = Math.min(...fresh.map((c) => c.day));
    const first = fresh.filter((c) => c.day <= minDay + 2);
    return first[Math.floor(Math.random() * first.length)];
  }
  return open[Math.floor(Math.random() * open.length)] || CHATS[0];
}

export const freshChats = (state) => {
  const days = activeDays(state);
  const seen = new Set(state.chatsSeen || []);
  return CHATS.filter((c) => c.day <= days && !seen.has(c.id)).length;
};
