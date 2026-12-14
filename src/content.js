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
  { mood: 'starry', text: 'Quokkas wurden schon vor über 300 Jahren von europäischen Seefahrern beschrieben. Wir sind also quasi historisch 📜' },
  { mood: 'wink', text: 'Wir haben keine Angst vor Menschen – deshalb kommen wir so nah ran. Mutig oder neugierig? Beides! 😄' },
  { mood: 'surprised', text: 'Quokkas können bei Hitze ihre Pfoten ablecken, um sich abzukühlen. Eingebaute Klimaanlage! 🌡️' },
  { mood: 'love', text: 'Ein Quokka-Joey schaut mit etwa vier Monaten zum ersten Mal aus dem Beutel raus. Erster Blick auf die Welt 🥹' },
  { mood: 'calm', text: 'Auf Rottnest gibt’s kaum Süßwasser. Wir sind Meister darin, mit wenig auszukommen 💧' },
  { mood: 'cheer', text: 'Wir haben richtig starke Hinterbeine – damit hüpfen wir durchs Gebüsch wie kleine Flummis 🦘' },
  { mood: 'question', text: 'Quokkas legen Trampelpfade durchs Gestrüpp an – kleine Quokka-Autobahnen, die alle benutzen 🛣️' },
  { mood: 'starry', text: 'Der Quokka-Selfie wurde so berühmt, dass sogar Promis extra nach Rottnest reisen. Wir sind Influencer 📸✨' },
  { mood: 'grumpy', text: 'Wir sind nicht mit Ratten verwandt! Wir sind mit Kängurus verwandt. Bitte notieren 📝😤' },
  { mood: 'sleepy', text: 'An heißen Tagen dösen Quokkas stundenlang im Schatten. Ich nenn das nicht faul – ich nenn das effizient 😴' },

  // ---------- neu in 1.0 ----------
  { mood: 'question', text: 'Das Wort „Quokka“ kommt vermutlich aus der Sprache der Noongar – der Aborigines im Südwesten Australiens 🗣️' },
  { mood: 'wink', text: 'Wir können Fett im Schwanz speichern – für Zeiten, in denen es wenig zu fressen gibt. Ein eingebauter Vorratsschrank 🍱' },
  { mood: 'starry', text: 'Außer auf Rottnest leben Quokkas auch auf Bald Island, einer kleinen Insel an der Südküste von Westaustralien 🏝️' },
  { mood: 'cheer', text: 'Wir sind die einzige Art in unserer Gattung Setonix. Wirklich einzigartig – im wahrsten Sinne 💫' },
  { mood: 'calm', text: 'Die Noongar nennen Rottnest „Wadjemup“ – den Ort jenseits des Wassers 🌊' },
  { mood: 'surprised', text: 'Rund um Rottnest ziehen im australischen Frühling Buckelwale vorbei 🐋 Ich wink dann immer. Sie winken nie zurück.' },
  { mood: 'jump', text: 'Rottnest liegt knapp 20 Kilometer vor der Küste. Mit der Fähre ist man in etwa einer halben Stunde da ⛴️ Quasi um die Ecke!' },
  { mood: 'love', text: 'Wir halten unser Essen mit den Vorderpfoten fest, wie ein kleines Sandwich 🌿🥪' },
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
  'Du bist nicht hinten dran. Du bist genau da, wo dein Weg gerade ist 🧭',
  'Ein schlechter Tag ist kein schlechtes Leben 💛',
  'Wenn du heute nur eine Sache schaffst: Sei nett zu dir.',
  'Mut heißt nicht keine Angst haben. Mut heißt trotzdem einen kleinen Schritt machen 🐾',
  'Du darfst stolz sein, auch auf kleine Sachen. Gerade auf die!',
  'Fünf Minuten jetzt sind besser als eine Stunde „irgendwann“ ⏱️',
  'Morgen-Du hat angerufen. Es sagt: Danke im Voraus 📞',
  'Wachstum sieht von innen oft nach Chaos aus. Das ist normal 🌱',
  'Du bist die Konstante. Die Laune kommt und geht 🌦️',
  'Lieber ein kleiner Schritt in die richtige Richtung als ein großer in keine.',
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
  { q: 'Was ist rot und schlecht für die Zähne?', a: 'Ein Ziegelstein 🧱' },
  { q: 'Was sagt ein Gen, wenn es ein anderes trifft?', a: '„Hallo, Gen-osse!“ 🧬' },
  { q: 'Warum können Bienen so gut rechnen?', a: 'Weil sie den ganzen Tag mit Summen zu tun haben 🐝' },
  { q: 'Was ist ein Cowboy ohne Pferd?', a: 'Ein Sattelschlepper 🤠' },
  { q: 'Wie nennt man einen dicken Vegetarier?', a: 'Biotonne 🥦' },
  { q: 'Was macht ein Quokka in der Disco?', a: 'Den Beutel schwingen 🕺🦘' },
  { q: 'Was liegt am Strand und spricht undeutlich?', a: 'Eine Nuschel 🐚' },
  { q: 'Wie nennt man einen Bären ohne Ohren?', a: 'B 🐻' },
  { q: 'Was ist gelb und kann nicht schwimmen?', a: 'Ein Bagger. Bitte nicht nachmachen 🚧' },
  { q: 'Warum hat der Quokka immer ein Handy dabei?', a: 'Für Notfall-Selfies 🤳' },
  { q: 'Wo wohnen Katzen?', a: 'Im Miezhaus 🐈🏠' },
  { q: 'Was ist das Lieblingsfach von Quokkas?', a: 'Hüpf-Geschichte 📚🦘' },
  { q: 'Was macht ein Mathematiker im Garten?', a: 'Wurzeln ziehen 🌱' },
  { q: 'Wie heißt der traurigste Fisch?', a: 'Der Heulbutt 🐟😢' },
  { q: 'Was ist grün und rennt durch den Wald?', a: 'Ein Rudel Gurken 🥒🥒' },
  { q: 'Was ist braun und schwimmt unter Wasser?', a: 'Ein U-Brot 🍞🌊' },
  { q: 'Was sagt ein Ei zum anderen?', a: '„Lass uns zusammen in die Pfanne hauen!“ 🍳' },
  { q: 'Welches Tier kann am besten springen?', a: 'Ein Quokka. Häuser können nämlich nicht springen 🏠😎' },
  { q: 'Wie nennt man eine Gruppe Quokkas, die zusammen Musik macht?', a: 'Eine Beutel-Band 🎸🦘' },
  { q: 'Was macht eine Wolke mit Juckreiz?', a: 'Sie fliegt zum Kratzer – äh, Wolkenkratzer 🏙️' },

  // ---------- neu in 1.0 ----------
  { q: 'Wie heißt der Bruder von Elvis?', a: 'Zwölvis 🎸' },
  { q: 'Was sagt die Null zur Acht?', a: '„Schicker Gürtel!“ 8️⃣' },
  { q: 'Treffen sich zwei Kerzen. Fragt die eine: „Ist Wasser eigentlich gefährlich?“', a: 'Sagt die andere: „Davon kannst du ausgehen!“ 🕯️' },
  { q: 'Was ist schwarz-weiß und hüpft auf und ab?', a: 'Ein Pinguin auf dem Trampolin 🐧' },
  { q: 'Was sagt ein Schneemann zum anderen?', a: '„Riechst du auch Karotten?“ 🥕⛄' },
  { q: 'Wie nennt man einen Schneemann im Juli?', a: 'Pfütze ☀️💧' },
  { q: 'Wie nennt man einen Quokka, der zaubern kann?', a: 'Hokus-Pokus-Quokkus 🪄🦘' },
  { q: 'Welchen Keks isst man nicht, sondern akzeptiert ihn?', a: 'Den Cookie auf Webseiten 🍪💻' },
  { q: 'Warum können Quokkas so gut Geheimnisse bewahren?', a: 'Sie stecken einfach alles in den Beutel 🦘🤫' },
  { q: 'Wo surfen Fische am liebsten?', a: 'Im Netz 🐟📶' },
  { q: 'Wie kriegt man einen Elefanten in einen Kühlschrank?', a: 'Tür auf, Elefant rein, Tür zu. Fertig 🐘🧊' },
  { q: 'Was hat vier Beine und kann fliegen?', a: 'Zwei Vögel 🐦🐦' },
  { q: 'Was ist Koras Lieblingsgemüse?', a: 'Keins. Erdbeeren sind kein Gemüse. Nächste Frage 🍓😤' },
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
  { q: 'Was hat vier Beine am Morgen, zwei am Mittag und drei am Abend?', a: 'Der Mensch – Krabbeln, Gehen, mit Stock 🧓' },
  { q: 'Je mehr davon da ist, desto weniger siehst du. Was ist es?', a: 'Dunkelheit 🌑' },
  { q: 'Was kann man fangen, aber nicht werfen?', a: 'Eine Erkältung 🤧' },
  { q: 'Was hat viele Schlüssel, kann aber kein Schloss öffnen?', a: 'Ein Klavier 🎹' },
  { q: 'Was wird kürzer, je länger es lebt?', a: 'Eine Kerze 🕯️' },
  { q: 'Was hat einen Kopf und einen Fuß, aber keinen Körper?', a: 'Ein Bett 🛏️' },
  { q: 'Was steht in der Mitte von Paris?', a: 'Das R 🔤' },
  { q: 'Was kommt nach unten, aber nie wieder nach oben?', a: 'Regen 🌧️' },
  { q: 'Was ist voller Löcher und hält trotzdem Wasser?', a: 'Ein Schwamm 🧽' },
  { q: 'Welches Wort wird immer falsch geschrieben?', a: '„Falsch“ ✏️' },
  { q: 'Ein Hahn legt ein Ei auf die Dachspitze. Auf welche Seite rollt es?', a: 'Gar nicht – Hähne legen keine Eier 🐓' },
  { q: 'Was hat 88 Tasten und ist kein Computer?', a: 'Auch ein Klavier – erwischt! 🎹😄' },

  // ---------- neu in 1.0 ----------
  { q: 'Was geht durch die ganze Stadt, bewegt sich aber nicht?', a: 'Die Straße 🛣️' },
  { q: 'Was wird kleiner, je mehr du es benutzt?', a: 'Ein Radiergummi – oder ein Stück Seife 🧼' },
  { q: 'Was hat einen Daumen und vier Finger, lebt aber nicht?', a: 'Ein Handschuh 🧤' },
  { q: 'Was antwortet dir, obwohl es keinen Mund hat?', a: 'Ein Echo … Echo … Echo 🏔️' },
  { q: 'Was hat Ringe, aber keine Finger?', a: 'Ein Baum 🌳' },
  { q: 'Je mehr du davon machst, desto mehr lässt du hinter dir. Was ist es?', a: 'Schritte 👣' },
  { q: 'Was hat ein Bett, schläft aber nie, und läuft, ohne zu gehen?', a: 'Ein Fluss 🏞️' },
  { q: 'Man kann ihn nicht sehen, aber er bewegt die Bäume. Was ist es?', a: 'Der Wind 🌬️' },
  { q: 'Zwei Väter und zwei Söhne gehen angeln. Jeder fängt einen Fisch – es sind aber nur drei. Wie geht das?', a: 'Es sind nur drei Leute: Opa, Vater und Sohn 🎣' },
  { q: 'Was hat Blätter, ist aber kein Baum?', a: 'Ein Buch 📖' },
  { q: 'Was ist leicht zu heben, aber kaum weit zu werfen?', a: 'Eine Feder 🪶' },
  { q: 'Wer hat immer eine Erdbeere im Kopf?', a: 'Ich. Ganz eindeutig 🍓🦘' },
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
  '01-21': { mood: 'wink', text: 'Heute ist Tag der Jogginghose! 👖 Ich trag meine schon seit Jahren. Also … Fell.' },
  '02-09': { mood: 'cheer', text: 'Tag der Pizza! 🍕 Ich nehm eine mit Erdbeeren. Was? Ist ein Klassiker!' },
  '02-27': { mood: 'jump', text: 'Heute ist Tag der Erdbeere!!! 🍓🍓🍓 Bester Tag des Jahres!', button: '🍓 Feiern!', dialog: 'strawberryDay' },
  '02-14': { mood: 'love', text: 'Valentinstag! 💕 Sag heute jemandem, dass du ihn magst. Mich zählst du doch auch, oder? 🥹' },
  '03-14': { mood: 'question', text: 'Pi-Tag! 3,14159 … weiter komm ich nicht. Aber Kuchen essen kann ich 🥧' },
  '03-20': { mood: 'cheer', text: 'Frühlingsanfang UND Weltglückstag! 🌷 Und ich bin ja das glücklichste Tier der Welt – heute ist also quasi mein Feiertag 😄' },
  '04-01': { mood: 'wink', text: 'Ich hab heute 1000 Punkte für dich gesammelt! … April, April 😜' },
  '04-23': { mood: 'calm', text: 'Welttag des Buches 📚 Zehn Seiten heute? Ich hör zu, wenn du vorliest.' },
  '05-04': { mood: 'starry', text: 'May the 4th be with you! ✨ Möge die Macht mit deinen Quests sein.' },
  '05-17': { mood: 'jump', text: 'Psst … weißt du, was heute für ein Tag ist? 🎂👀', button: '🎂 Was denn?', dialog: 'koraBday' },
  '05-25': { mood: 'wink', text: 'Handtuchtag! 🧺 Immer wissen, wo dein Handtuch ist – und die Antwort ist 42.' },
  '06-21': { mood: 'cheer', text: 'Längster Tag des Jahres! ☀️ So viel Tageslicht – nutzen wir’s!' },
  '07-07': { mood: 'love', text: 'Welttag der Schokolade 🍫 Ein Stück zählt als Selbstfürsorge. Hab ich nachgelesen.' },
  '08-08': { mood: 'grumpy', text: 'Heute ist Weltkatzentag. Pff. Und wann ist Weltquokkatag?! 😤🐈' },
  '08-13': { mood: 'jump', text: 'Heute ist Linkshänder-Tag! Versuch mal, mit links Zähne zu putzen 😄' },
  '09-22': { mood: 'calm', text: 'Herbstanfang 🍂 Zeit für Tee, Decken und neue Gewohnheiten.' },
  '10-01': { mood: 'sleepy', text: 'Tag des Kaffees ☕ Ich trink keinen, aber ich riech gern dran.' },
  '10-03': { mood: 'cheer', text: 'Feiertag! Gönn dir heute was Schönes 🎉' },
  '10-31': { mood: 'surprised', text: 'Happy Halloween! 🎃 Ich verkleide mich als … Quokka. Gruselig, oder? 👻' },
  '11-13': { mood: 'love', text: 'Welttag der Freundlichkeit 💛 Sag heute jemandem was Nettes – oder lass es mich ausrichten 💌' },
  '11-11': { mood: 'jump', text: 'Elf Uhr elf am Elften Elften – Helau und Alaaf! 🎭' },
  '12-06': { mood: 'love', text: 'Nikolaus! 🎅 Hast du deine Stiefel geputzt? Ich hab dir eine imaginäre Erdbeere reingelegt 🍓' },
  '12-21': { mood: 'calm', text: 'Kürzester Tag des Jahres. Ab morgen wird’s wieder heller 🌅' },
  '12-24': { mood: 'starry', text: 'Frohe Weihnachten! 🎄✨ Ich hoffe, du hast einen warmen, schönen Abend.' },
  '12-25': { mood: 'love', text: 'Erster Weihnachtstag! 🎁 Heute zählt Plätzchen essen als Quest. Hab ich entschieden.' },
  '12-26': { mood: 'calm', text: 'Zweiter Weihnachtstag – Reste essen und ausruhen 😌' },
  '12-31': { mood: 'jump', text: 'Silvester! 🎆 Was war dein schönster Moment dieses Jahr?' },

  // ---------- neu in 1.0 ----------
  '01-06': { mood: 'starry', text: 'Heilige Drei Könige 👑👑👑 Ich hätte als Geschenk Erdbeeren mitgebracht. Gold ist so unpraktisch.' },
  '03-01': { mood: 'love', text: 'Heute ist Tag des Kompliments! 💐 Also: Du bist großartig. Jetzt du – mach jemandem ein Kompliment!' },
  '04-07': { mood: 'cheer', text: 'Weltgesundheitstag! 🩺 Wasser, Bewegung, Schlaf – heute fühlt sich jede Leben-Quest doppelt gut an 😄' },
  '04-22': { mood: 'calm', text: 'Tag der Erde 🌍 Vielleicht heute beim Spazierengehen ein bisschen Müll aufsammeln? Die Quokkas danken dir.' },
  '05-01': { mood: 'jump', text: 'Feiertag! 🌳 Tag der Arbeit – also heute bitte möglichst wenig arbeiten. Befehl von Kora 😎' },
  '06-05': { mood: 'starry', text: 'Weltumwelttag 🌱 Kleine Idee: heute mal Rad statt Auto? Auf Rottnest machen das alle so 🚲' },
  '07-30': { mood: 'love', text: 'Internationaler Tag der Freundschaft 🫂 Schreib heute jemandem, was du an eurer Freundschaft magst. Ich fang an: Ich mag dich 💛' },
  '08-19': { mood: 'cheer', text: 'Welttag der Fotografie! 📸 Heute ein besonders schönes Tagesfoto? Ich bin bereit für mein Close-up 😁' },
  '09-21': { mood: 'calm', text: 'Weltfriedenstag 🕊️ Frieden fängt im Kleinen an – vielleicht heute mit jemandem Frieden schließen. Oder mit dir selbst.' },
  '10-04': { mood: 'love', text: 'Welttierschutztag 🐾 Heute bitte alle Tiere besonders lieb haben. Vor allem Quokkas. Vor allem mich.' },
  '10-10': { mood: 'love', text: 'Heute ist Welttag der psychischen Gesundheit 💛 Wie geht’s dir wirklich? Es ist okay, nicht okay zu sein – und mutig, darüber zu reden.' },
};

export function specialToday(d = new Date()) {
  const k = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  if (k === '02-29') return { mood: 'surprised', text: 'Der 29. Februar! Den gibt’s nur alle vier Jahre – heute ist quasi ein Bonus-Tag 🎁' };
  if (d.getDate() === 13 && d.getDay() === 5) return { mood: 'surprised', text: 'Freitag, der 13. 😱 Ich hab vorsichtshalber ein vierblättriges Kleeblatt dabei 🍀' };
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

  comfort: (v) => `Heute Abend mal wieder ${v}? Geht bei dir ja immer. Ich bring die Decke 🍿`,
  talent: (v) => `Du wolltest doch gern ${v} können. Wie wär’s heute mit zehn Minuten Üben? 🎯`,
  safe: (v) => `Falls es heute viel wird: Am sichersten fühlst du dich ${v}. Gönn dir einen Moment davon 💛`,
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
