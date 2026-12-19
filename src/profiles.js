// Personen-Profile – alles, was die App für bestimmte Leute anders macht.
// Erkannt wird das Profil am Namen (Groß-/Kleinschreibung egal).
//
// tone:      'cute' (kitschiger, mehr Herzchen) · 'normal' · 'calm' (ruhig, wenig Kitsch) · 'baddie' (erwachsen, selbstbewusst 💅) · 'tiktok' (jung, TikTok-Baddie)
// intro:     Dialog, den Kora beim ersten Mal von selbst startet
// dialogs:   eigene Dialog-Schritte (wie in dialogs.js)
// menu:      zusätzliche Antworten im "Mit Kora reden"-Menü
// lines:     zusätzliche Sprüche auf der Startseite
// specials:  einmalige Nachrichten, die nach X aktiven Tagen kommen
// tasks:     eigene wiederholbare Quests (sind sofort aktiv)
// extrasOn:  Extra-Quests aus tasks.js, die bei dieser Person von Anfang an aktiv sind (z. B. 'handyfrei')
// quests:    persönliche Einmal-Quests (bleiben, bis sie erledigt sind) · after = ab X aktiven Tagen · requires = erst nach Quest-ID
// main:      Main Quests – nur, wenn hier welche eingetragen sind. Mit Etappen. (Darf auch eine Funktion (state) => [...] sein.)
//
// Eingaben bei Einmal-Quests:
//   input: { label, placeholder, rows } – beim Abhaken was aufschreiben (landet auch im Journal)
//   goal:  { label, placeholder, days } – zwei Schritte: erst Ziel festlegen, später „geschafft“ bestätigen
//
// Punkte (automatisch im Rahmen gehalten):
//   persönliche Quests ≈ 25–70 P (leicht über normalen Quests)
//   Main Quests ≈ 400–1200 P insgesamt, verteilt auf Etappen

const pickRandom = (list) => list[Math.floor(Math.random() * list.length)];

// Für Uli 🦖
const DINO_FACTS = [
  'Der T-Rex lebte näher an unserer Zeit als am Stegosaurus. Der Stegosaurus war schon 80 Millionen Jahre ausgestorben, als der T-Rex auftauchte!',
  'Vögel SIND Dinosaurier. Jede Taube vor deinem Fenster ist ein kleiner Velociraptor 🐦',
  'Echte Velociraptoren waren ungefähr so groß wie ein Truthahn – und hatten Federn. Hollywood hat gelogen.',
  'Der Argentinosaurus war bis zu 35 Meter lang. Das sind ungefähr drei Straßenbahnen hintereinander 🚋',
  'Die T-Rex-Ärmchen waren gar nicht so schwach: Sie konnten um die 200 kg heben. Nur halt nicht bis zum Mund.',
  'Ein T-Rex-Zahn konnte bis zu 30 cm lang werden – mit Wurzel. So lang wie ein Lineal 📏',
  'Der Stegosaurus hatte ein Gehirn ungefähr so groß wie eine Walnuss. Und hat trotzdem überlebt. Hoffnung für uns alle.',
  'Es wurden schon versteinerte Dino-Kackhaufen gefunden. Die heißen Koprolithen. Bitte merken, für die nächste Party 💩',
  'Manche Dinos hatten Federn, Schnäbel und brüteten auf ihren Eiern – wie riesige Hühner 🐔',
  'Der Name „Dinosaurier“ heißt „schreckliche Echse“. Dabei waren viele eher wie große, verwirrte Vögel.',
  'Der Triceratops hatte bis zu 800 Zähne – die wuchsen ständig nach. Zahnarzt unnötig 🦷',
  'Der Spinosaurus war vermutlich ein halber Wasserdino und hat Fische gejagt. Ein Dino mit Schwimmbrille, quasi 🏊',
  'Die Dinos haben rund 165 Millionen Jahre die Erde regiert. Menschen gibt es erst seit ungefähr 300.000 Jahren. Wir sind Praktikanten.',
  'Auch in Deutschland gab es Dinos: Der Archaeopteryx (halb Dino, halb Vogel) wurde in Bayern gefunden 🪶',
  'Der kleinste bekannte Dino, Microraptor, war so groß wie eine Krähe und hatte vier Flügel.',
  'Kein Dino hat je einen Menschen gesehen. Nicht mal Feuerstein-Style. Sorry.',
];

// Schule ohne Abi-Druck (Luna, Abi erst 2029): Noten, Hausaufgaben, Klassenarbeiten
const SCHOOL_TASKS = [
  { id: 'schule-lernen', cat: 'wissen', name: 'Für die Schule gelernt', icon: '📚', note: 'Timer = Punkte nach Zeit', limit: 2,
    variants: [{ label: 'Gelernt', points: 15, decay: 5, min: 5 }], timer: { minutes: [15, 25, 45, 60], rate: 1 } },
  { id: 'hausaufgaben', cat: 'wissen', name: 'Hausaufgaben erledigt', icon: '✏️', limit: 1,
    variants: [{ label: 'Erledigt', points: 15 }] },
  { id: 'karteikarten', cat: 'wissen', name: 'Karteikarten / Vokabeln', icon: '🗂️', limit: 2,
    variants: [{ label: 'Gelernt', points: 10, decay: 5, min: 5 }] },
];
const SCHOOL_QUESTS = [
  { id: 'schule-noten', cat: 'wissen', icon: '📊', title: 'Noten-Check', points: 25,
    text: 'Schreib deine aktuellen Noten auf – ehrlich, ohne Drama. Dann weißt du, wo’s easy läuft und wo nicht.',
    input: { label: 'Deine Noten (und wo du besser werden willst):', placeholder: 'Mathe 3, Englisch 2 … besser werden in: …', rows: 4 } },
  { id: 'schule-arbeit', cat: 'wissen', icon: '📅', title: 'Nächste Arbeit, früh dran', points: 35, after: 3,
    text: 'Fang für die nächste Klassenarbeit schon eine Woche vorher an – jeden Tag 15 Minuten statt alles am Abend davor.' },
  { id: 'schule-frage', cat: 'wissen', icon: '🙋', title: 'Einmal nachfragen', points: 25, after: 6,
    text: 'Frag in einem Fach, wo du hängst, einmal bei der Lehrkraft oder jemandem aus der Klasse nach. Fragen ist kein Cringe.' },
  { id: 'schule-besser', cat: 'wissen', icon: '📈', title: 'Eine Note hochholen', points: 50, after: 14,
    text: 'Such dir ein Fach aus und hol dort bei der nächsten Arbeit oder im Test eine bessere Note als beim letzten Mal.' },
];
const TIKTOK_HYPE = [
  'POV: Du hast heute dein Handy weggelegt und bist einfach main character 🌙✨',
  'Nicht ich, die hier für dich hyped. Doch, genau ich. 💅',
  'Luna, du bist literally die Mondphase „voll leuchten“ 🌕',
  'Der Algorithmus vermisst dich? Gut so. Lass ihn warten 😮‍💨',
  'It’s giving Disziplin. It’s giving glow-up. It’s giving Luna 💫',
  'Real talk: Du bist cooler als jedes Video auf deiner For You Page.',
];

// 🐉 Maggies Idol: der Drachenlord. Fan-Humor mit seinen eigenen Sprüchen (Meddl, Etzala, Haider)
const DRACHE_JOKES = [
  'Meddl Loide! 🤘 Heute wird nicht rumgehaidert, heute werden Quests gemacht.',
  'Etzala geht’s los, Maggie. Quest Nummer eins. 🐉',
  'Was ist der Lieblings-Gruß von Quokkas? Meddl Loide natürlich. Wir sind Fans 🤘🐾',
  'Ein echter Drachenlord gibt nicht auf. Eine echte Maggie auch nicht. 🐉💅',
  'Ich bin zwar kein Drache, aber ein Quokka mit Metal im Herzen 🤘',
  'Haider gibt’s immer. Du machst trotzdem dein Ding – ganz im Sinne des Meisters 🐉',
  'Warum ist der Drache nie müde? Weil er immer Meddl on ist 🤘',
  'Rainer hätte für deine Quest-Serie heute ein ganzes Video gemacht. Mindestens drei Stunden lang 🎥🐉',
  'Etzala mal ehrlich: Du hast mehr Ausstrahlung als ein Drache mit Feueratem 🔥',
];

// 🚭 Vape-Detox (Maggie & Charly): ohne Druck, Rückfall = kein Drama, einfach weiter
// Der Tages-Haken „vape-frei“ sitzt jetzt in der Main-Quest-Karte (detox.js) – mit Serie am Stück.
const VAPE_TASKS = [
  { id: 'vape-craving', cat: 'leben', name: 'Craving überstanden', icon: '🌊', note: 'Lust kam – du hast nicht gezogen', limit: 3,
    variants: [{ label: 'Überstanden', points: 5 }] },
];
const VAPE_QUESTS = [
  { id: 'vape-warum', cat: 'leben', icon: '📝', title: 'Dein Warum', points: 25,
    text: 'Schreib auf, warum du von der Vape weg willst. Wenn’s hart wird, liest du das nochmal.',
    input: { label: 'Warum willst du aufhören?', placeholder: 'Für mich, weil …', rows: 3 } },
  { id: 'vape-planb', cat: 'leben', icon: '🧠', title: 'Plan B fürs Craving', points: 25, after: 1,
    text: 'Leg dir drei Sachen zurecht, die du machst, wenn die Lust kommt: Wasser trinken, Kaugummi, kurz raus …',
    input: { label: 'Deine drei Notfall-Sachen:', placeholder: '1. …\n2. …\n3. …', rows: 3 } },
  { id: 'vape-weg', cat: 'struktur', icon: '🗑️', title: 'Aus den Augen', points: 30, after: 2,
    text: 'Vape und Liquids aus Tasche und Zimmer verbannen. Was nicht griffbereit ist, zieht man seltener.' },
  { id: 'vape-buddy', cat: 'soziales', icon: '🤝', title: 'Jemanden einweihen', points: 25, after: 3,
    text: 'Sag einer Person, dass du aufhörst. Jemand, der dich anfeuert, macht alles leichter.' },
  { id: 'vape-geld', cat: 'leben', icon: '💸', title: 'Was du sparst', points: 30, after: 10,
    text: 'Rechne aus, wie viel Geld du im Monat ohne Vape sparst – und gönn dir davon was Schönes.',
    input: { label: 'So viel sparst du – und das gönnst du dir:', placeholder: 'ca. … € im Monat → …', rows: 2 } },
  { id: 'vape-trigger', cat: 'leben', icon: '🔎', title: 'Deine Vape-Momente', points: 30, after: 5,
    text: 'Wann greifst du automatisch zur Vape? Nach dem Essen, beim Zocken, auf dem Weg …? Schreib deine drei Momente auf – und was du stattdessen machst.',
    input: { label: 'Deine Momente und dein Ersatz:', placeholder: 'Nach dem Essen → Zähne putzen\n…', rows: 3 } },
  { id: 'vape-party', cat: 'soziales', icon: '🎉', title: 'Feiern ohne Zug', points: 45, after: 14,
    text: 'Geh einmal feiern oder zu einem Treffen, bei dem andere vapen – und bleib dabei. Der härteste Test von allen.' },
  { id: 'vape-brief', cat: 'leben', icon: '✉️', title: 'Brief an dein altes Ich', points: 40, after: 30,
    text: 'Schreib deinem Ich von vor einem Monat, wie es jetzt ist. Was war leichter als gedacht, was schwerer?',
    input: { label: 'Liebes altes Ich, …', placeholder: 'Ich hätte nicht gedacht, dass …', rows: 4 } },
];

// 🚬 Maggie: Rauchfrei durch 2027 (Karte in detox.js) – Vorbereitung jetzt, Start am 1. Januar
const SMOKE_QUESTS = [
  { id: 'rauch-warum', cat: 'leben', icon: '📝', title: 'Warum rauchfrei?', points: 30,
    text: 'Schreib auf, warum du 2027 rauchfrei schaffen willst. Wenn’s im Februar hart wird, liest du das hier.',
    input: { label: 'Warum willst du rauchfrei werden?', placeholder: 'Für mich, weil …', rows: 3 } },
  { id: 'rauch-momente', cat: 'leben', icon: '🔎', title: 'Deine Rauch-Momente', points: 30,
    text: 'Wann rauchst du eigentlich? Kaffee, nach dem Essen, Party, Stress …? Schreib deine Top 3 auf – das sind die Momente, für die du einen Plan brauchst.',
    input: { label: 'Deine drei Rauch-Momente:', placeholder: '1. Morgens zum Kaffee\n2. …\n3. …', rows: 3 } },
  { id: 'rauch-planb', cat: 'leben', icon: '🧠', title: 'Plan B für jeden Moment', points: 35,
    text: 'Für jeden deiner Rauch-Momente eine Sache, die du stattdessen machst. Kaugummi, Wasser, kurz raus, Kora fragen …',
    input: { label: 'Moment → stattdessen:', placeholder: 'Kaffee → mit Strohhalm, andere Ecke\n…', rows: 3 } },
  { id: 'rauch-buddy', cat: 'soziales', icon: '🤝', title: 'Sag’s deinen Leuten', points: 30,
    text: 'Erzähl mindestens zwei Leuten, dass du ab Januar rauchfrei bist. Wer’s weiß, bietet dir keine an – und feuert dich an.' },
  { id: 'rauch-silvester', cat: 'struktur', icon: '🧨', title: 'Silvester-Aufräumen', points: 40,
    text: 'Bis Neujahr: Kippen, Feuerzeuge, Aschenbecher raus aus Tasche, Zimmer und Jacke. Ins neue Jahr ohne Vorrat.' },
  { id: 'rauch-belohnung', cat: 'leben', icon: '🎁', title: 'Deine Belohnung', points: 30, after: 10,
    text: 'Was gönnst du dir vom gesparten Geld, wenn der erste rauchfreie Monat geschafft ist? Konkret aufschreiben.',
    input: { label: 'Das gönn ich mir:', placeholder: 'Nach Monat 1: …', rows: 2 } },
  { id: 'rauch-bewegung', cat: 'sport', icon: '🫁', title: 'Spür die Lunge', points: 40, after: 25,
    text: 'Geh eine Runde laufen oder Treppen steigen und achte drauf: Wie fühlt sich das Atmen inzwischen an?' },
  { id: 'rauch-party', cat: 'soziales', icon: '🖤', title: 'Goth Night, rauchfrei', points: 50, after: 35,
    text: 'Ein Abend draußen mit deinen Leuten – und keine einzige. Wer das schafft, schafft alles.' },
];

// 🏋️‍♀️ Maggie: Gym (Karte in gym.js)
const GYM_QUESTS = [
  { id: 'gym-tage', cat: 'struktur', icon: '📅', title: 'Feste Gym-Tage', points: 25,
    text: 'Leg dir feste Tage fürs Gym fest und trag sie in den Kalender ein – wie einen Termin, den man nicht absagt.',
    input: { label: 'Deine Gym-Tage:', placeholder: 'z. B. Montag & Donnerstag nach der Arbeit', rows: 1 } },
  { id: 'gym-tasche', cat: 'struktur', icon: '🎒', title: 'Gepackte Tasche', points: 20, after: 1,
    text: 'Pack eine Gym-Tasche, die immer fertig an der Tür steht. Keine Ausreden mehr wegen „muss erst noch packen“.' },
  { id: 'gym-playlist', cat: 'leben', icon: '🤘', title: 'Metal-Workout-Playlist', points: 25, after: 2,
    text: 'Bau dir eine Gym-Playlist, die so hart ist, dass du gar nicht anders kannst als durchzuziehen. Meddl on 🐉' },
  { id: 'gym-plan', cat: 'sport', icon: '📋', title: 'Dein Trainingsplan', points: 35, after: 4,
    text: 'Schreib dir einen einfachen Plan: welche Übungen, wie viele Sätze. Oder frag im Gym nach einer Einweisung.',
    input: { label: 'Dein Plan:', placeholder: 'Tag A: Beine …\nTag B: Oberkörper …', rows: 3 } },
  { id: 'gym-kurs', cat: 'sport', icon: '🧘‍♀️', title: 'Mal einen Kurs', points: 35, after: 8,
    text: 'Probier einen Kurs in deinem Gym aus, den du noch nie gemacht hast. Ist in der Mitgliedschaft ja eh drin.' },
  { id: 'gym-buddy', cat: 'soziales', icon: '👯', title: 'Gym-Date', points: 40, after: 12,
    text: 'Nimm jemanden mit ins Gym – Henna will eh sportlicher werden 😏' },
  { id: 'gym-pr', cat: 'sport', icon: '🏆', title: 'Neuer Rekord', points: 40, after: 20,
    text: 'Schaff bei einer Übung mehr Gewicht oder mehr Wiederholungen als je zuvor.',
    input: { label: 'Welche Übung, wie viel?', placeholder: 'z. B. Hip Thrust 60 kg × 8', rows: 1 } },
  { id: 'gym-foto', cat: 'leben', icon: '📸', title: 'Vorher / Nachher', points: 45, after: 40,
    text: 'Mach ein Foto im gleichen Spiegel wie in deiner ersten Gym-Woche. Nur für dich – aber du wirst es sehen.' },
];
const vapeOf = (st) => detoxInfo(st, 'vape');
const VAPE_LINES = [
  { mood: 'calm', text: 'Craving? Zehn tiefe Atemzüge, ein Glas Wasser – meistens ist es nach drei Minuten wieder weg 🌊' },
  { mood: 'love', text: 'Falls du heute doch gezogen hast: kein Drama. Trag’s ehrlich ein – morgen ist ein neuer Tag 💛' },
  { mood: 'cheer', if: (st) => vapeOf(st)?.streak >= 3, text: (st) => `${vapeOf(st).streak} Tage am Stück vape-frei. Die Serie willst du doch nicht wegwerfen, oder? 🚭🔥` },
  { mood: 'starry', if: (st) => vapeOf(st)?.streak >= 14, text: 'Zwei Wochen plus ohne Vape. Du bist ehrlich gesagt ein bisschen krass 😮‍💨✨' },
  { mood: 'question', if: (st) => { const v = vapeOf(st); return v && !v.loggedToday && new Date().getHours() >= 18; }, text: 'Heute schon den Vape-Haken gesetzt? Unten bei den Main Quests 🚭' },
  { mood: 'love', if: (st) => vapeOf(st)?.slipYesterday, text: 'Gestern war ein Ausrutscher. Heute zählt doppelt – nie zweimal hintereinander 💪' },
];

// 🚬🏋️‍♀️ Maggie: Rauchfrei 2027 & Gym
const smokeOf = (st) => detoxInfo(st, 'smoke');
const MAGGIE_SMOKE_LINES = [
  { mood: 'starry', if: (st) => smokeOf(st) && !smokeOf(st).started, text: (st) => `Noch ${smokeOf(st).daysToStart} ${smokeOf(st).daysToStart === 1 ? 'Tag' : 'Tage'} bis „Rauchfrei durch 2027“. Schon deine Vorbereitungs-Quests gemacht? 🚭🖤` },
  { mood: 'calm', if: (st) => smokeOf(st) && !smokeOf(st).started, text: 'Tipp für Silvester: Die letzte Schachtel nicht „noch aufrauchen“. Einfach weg damit 🧨' },
  { mood: 'cheer', if: (st) => smokeOf(st)?.started && smokeOf(st).free >= 1, text: (st) => `${smokeOf(st).free} rauchfreie Tage dieses Jahr. Jeder einzelne gehört dir – den nimmt dir keiner mehr weg 🖤` },
  { mood: 'love', if: (st) => smokeOf(st)?.slipYesterday, text: 'Gestern eine geraucht? Okay. Heute ist der wichtigste Tag: nie zweimal hintereinander. Ich glaub an dich 💪' },
  { mood: 'question', if: (st) => { const s = smokeOf(st); return s?.started && s.gap != null && s.gap >= 3; }, text: 'Hey, du hast ein paar Tage nichts bei Rauchfrei eingetragen. Kein Urteil – egal was war, trag einfach heute wieder ein 💛' },
  { mood: 'question', if: (st) => { const s = smokeOf(st); return s?.started && !s.loggedToday && new Date().getHours() >= 19; }, text: 'Abend-Check: Heute rauchfrei? Haken setzen nicht vergessen 🚭' },
  { mood: 'wink', if: (st) => smokeOf(st)?.started, text: 'Rauchen ist so 2026. Du bist 2027 😏🖤' },
  { mood: 'calm', if: (st) => smokeOf(st)?.started, text: 'Craving? Drück auf mich und dann „🚨 Craving-SOS“. Drei Minuten, dann ist es meistens vorbei 🌊' },
  { mood: 'wink', text: 'Die Gym-Mitgliedschaft bezahlt sich nicht von allein, Queen 😏🏋️‍♀️' },
  { mood: 'cheer', if: (st) => { const g = gymInfo(st); return g && g.week < g.goal; }, text: (st) => { const g = gymInfo(st); return `Gym diese Woche: ${g.week}/${g.goal}. Da geht noch was 💪🖤`; } },
  { mood: 'starry', if: (st) => { const g = gymInfo(st); return g && g.week >= g.goal; }, text: 'Wochenziel im Gym geschafft. Goth-Girl mit Glutes of Steel 🦇💪' },
  { mood: 'love', if: (st) => gymInfo(st)?.gap >= 10, text: 'Lange nicht im Gym gewesen? Kein Drama. Heute nur 20 Minuten – hingehen ist der ganze Trick 🖤' },
  { mood: 'wink', text: 'Metal auf die Ohren, Gewichte in die Hand. Der Drachenlord wäre stolz 🤘🏋️‍♀️' },
];

// 👑 Maggies zweite große Liebe: König Söder (harmlos, kein Politik-Kram)
const SOEDER_JOKES = [
  'Breaking News: König Söder hat angerufen. Er will wissen, ob du heute schon deine Quests gemacht hast 👑🥨',
  'Maggie & Markus – klingt wie ein Liebesfilm. Bayern-Edition 💘🥨',
  'Söder würde für deinen Lidstrich ein eigenes Gesetz erlassen. Mindestens. 👑🖤',
  'Wenn du heute alles schaffst, postet Söder bestimmt eine Bratwurst nur für dich 🌭',
  'Er isst Döner auf Instagram, du slayst Quests. Ihr seid quasi gleich 👑',
  'Königin an der Seite vom König? Erst die Quests, dann der Thron 👑🖤',
  'Goth-Queen trifft Bayern-König. Das Crossover, das keiner kommen sah 🖤🥨',
];

// 💔 Rebecca vs. Tinder
const TINDER_JOKES = [
  'Neues Match? Lass mich raten: „Hey“. Ohne Punkt. Ohne Frage. Ohne Persönlichkeit 🙄',
  'Männer auf Tinder: „Ich bin anders.“ Spoiler: Sind sie nicht 💅',
  'Wenn er nicht weiß, wie man eine Frage stellt, weiß er auch nicht, wie man eine Frau behandelt. Next.',
  'Kompetenz-Check: Kann er einen ganzen Satz schreiben? Nein? Dann war’s das 🚮',
  'Du bist Lehrerin, Designerin, Streamerin und Atzin. Er hat „Gym“ in der Bio. Ich sag nur … 😏',
];

// Für Schüler:innen (Abi 2027, Sachsen-Anhalt) – Alina & Charly
const ABI_TASKS = [
  { id: 'abi-lernen', cat: 'wissen', name: 'Fürs Abi gelernt', icon: '📚', note: 'Timer = Punkte nach Zeit', limit: 3,
    variants: [{ label: 'Gelernt', points: 20, decay: 5, min: 10 }], timer: { minutes: [25, 45, 60, 90], rate: 1 } },
  { id: 'hausaufgaben', cat: 'wissen', name: 'Hausaufgaben erledigt', icon: '✏️', limit: 1,
    variants: [{ label: 'Erledigt', points: 15 }] },
  { id: 'karteikarten', cat: 'wissen', name: 'Karteikarten gelernt', icon: '🗂️', note: 'Vokabeln, Formeln, Daten', limit: 2,
    variants: [{ label: 'Gelernt', points: 10, decay: 5, min: 5 }] },
  { id: 'altabi', cat: 'wissen', name: 'Alte Abi-Aufgabe gerechnet', icon: '📝', note: 'Altabi / Probeklausur', limit: 1,
    variants: [{ label: 'Gerechnet', points: 25 }] },
  { id: 'zusammenfassung', cat: 'wissen', name: 'Zusammenfassung geschrieben', icon: '🧾', note: 'ein Thema auf einer Seite', limit: 1,
    variants: [{ label: 'Geschrieben', points: 20 }] },
];
const ABI_QUESTS = [
  { id: 'abi-faecher', cat: 'wissen', icon: '🗺️', title: 'Die Abi-Landkarte', points: 30,
    text: 'Schreib alle Prüfungsfächer und ihre Themen auf eine Seite. Dann weißt du genau, was auf dich zukommt.',
    input: { label: 'Deine Prüfungsfächer (und die wichtigsten Themen):', placeholder: 'Mathe: Analysis, Stochastik …', rows: 5 } },
  { id: 'abi-lernplan', cat: 'wissen', icon: '📅', title: 'Lernplan bis April', points: 45, after: 2,
    text: 'Mach einen Lernplan bis zu den Prüfungen am 13. April – mit Pausen und freien Tagen!' },
  { id: 'abi-lerngruppe', cat: 'soziales', icon: '👯', title: 'Lerngruppe', points: 40, after: 4,
    text: 'Triff dich mit Leuten aus deinem Jahrgang zum gemeinsamen Lernen. Snacks sind Pflicht.' },
  { id: 'abi-mathe', cat: 'wissen', icon: '📐', title: 'Ein komplettes Mathe-Altabi', points: 60, after: 7,
    text: 'Rechne ein ganzes altes Mathe-Abi durch – unter Prüfungsbedingungen, mit Zeit stoppen.' },
  { id: 'abi-deutsch', cat: 'wissen', icon: '📜', title: 'Probe-Interpretation', points: 55, after: 10,
    text: 'Schreib eine komplette Deutsch-Interpretation / Erörterung zur Übung und lass sie gegenlesen.' },
  { id: 'abi-englisch', cat: 'wissen', icon: '🇬🇧', title: 'English Mock Exam', points: 50, after: 14,
    text: 'Bearbeite eine alte Englisch-Abi-Aufgabe. Bonus: Danach eine Folge Serie auf Englisch zur Belohnung.' },
  { id: 'abi-muendlich', cat: 'wissen', icon: '🎤', title: 'Mündliche Generalprobe', points: 45, after: 20,
    text: 'Halte deinen Vortrag für die mündliche Prüfung einmal vor jemandem – Familie, Freunde oder Kora zählt nicht 😉' },
  { id: 'abi-pause', cat: 'leben', icon: '🛋️', title: 'Ein ganzer freier Tag', points: 30, after: 25,
    text: 'Nimm dir einen kompletten Tag frei vom Lernen. Ohne schlechtes Gewissen. Pausen gehören zum Plan!' },
  { id: 'abi-zukunft', cat: 'wissen', icon: '🧭', title: 'Was kommt danach?', points: 40, after: 30,
    text: 'Recherchiere drei Sachen, die du nach dem Abi machen könntest – Studium, Ausbildung, Reisen, FSJ …',
    input: { label: 'Deine drei Ideen für nach dem Abi:', placeholder: '1. …\n2. …\n3. …', rows: 4 } },
];
const ABI_MAIN = {
  id: 'abitur',
  cat: 'wissen',
  icon: '🎓',
  title: 'Das Abitur 2027',
  text: 'Der große Endgegner. Schritt für Schritt bis zum Abizeugnis am 9. Juli 2027.',
  note: 'Prüfungen ab 13. April · Zeugnisse bis 9. Juli. Du schaffst das! 💪',
  steps: [
    { label: 'Lernplan steht', points: 60 },
    { label: 'Jedes Prüfungsfach einmal komplett wiederholt', points: 150 },
    { label: 'Ein Altabi in jedem schriftlichen Fach geschafft', points: 200 },
    { label: 'Schriftliche Prüfungen geschafft ✍️', points: 300 },
    { label: 'Mündliche Prüfung geschafft 🎤', points: 200 },
    { label: 'ABIZEUGNIS IN DER HAND 🎓🎉', points: 500 },
  ],
};
const ABI_LINES = [
  { mood: 'cheer', text: 'Abi-Modus aktiviert! 📚 Eine Lern-Session heute und ich mach einen Freudentanz.' },
  { mood: 'calm', text: 'Kleiner Tipp: 25 Minuten lernen, 5 Minuten Pause. Quokkas schwören drauf 🍅' },
  { mood: 'wink', text: 'Wenn du später Abi-Präsidentin bist, will ich einen Platz in der ersten Reihe 🎓' },
  { mood: 'love', text: 'Egal wie die Noten werden: Ich bin jetzt schon stolz auf dich 💛' },
];

// Für Rebecca & Maggie 💅 – Kora mit Baddie-Energie: erwachsen, selbstbewusst, trocken. Nicht verspielt.
const BADDIE_HYPE = [
  'Du bist nicht „zu viel“. Die anderen sind einfach zu wenig. 💅',
  'Main-Character-Energy heute. Ich lass mir nichts anderes erzählen.',
  'Wer dich unterschätzt, hat schon verloren. Ist einfach so.',
  'Du siehst aus wie jemand, der heute alles abhakt und dabei noch gut riecht. 😌',
  'Standards hoch, Ausreden runter. Du weißt, wie’s geht.',
  'Ganz ehrlich: Wenn du in den Raum kommst, ändert sich die Stimmung. Nutz das.',
  'Du schuldest niemandem eine Erklärung. Nur dir selbst ein paar erledigte Quests 😏',
  'Selbstbewusst ist kein Charakterzug, das ist dein Standard-Modus.',
  'Heute ist kein Tag für Zweifel. Heute ist ein Tag für „watch me“.',
];
const BADDIE_LINES = [
  { mood: 'wink', text: 'Du siehst heute schon nach Hauptfigur aus. Jetzt noch die Quests, dann sind wir fertig 💅' },
  { mood: 'calm', text: 'Kein Stress. Eine Sache nach der anderen – aber mit Stil.' },
  { mood: 'wink', text: 'Erst die Quests, dann der Auftritt. So läuft das hier 😏' },
  { mood: 'starry', text: 'Erinnerung: Du bist die Person, über die man nachher redet. Positiv.' },
  { mood: 'neutral', text: 'Ausreden? Hab ich nicht bestellt.' },
  { mood: 'cheer', text: 'Kreis voll machen und dann gönnen. Du hast es dir verdient.' },
];

// Für Luna 📱 – Bildschirmzeit runter. Etappen werden aus ihrem Startwert gerechnet:
//   Ziel = 70 % vom Start (mind. 2 Std.), sanfter Handy-Entzug; dazwischen zwei gleich große Schritte, alles auf ½ Std. gerundet.
//   z. B. 4 Std. → 3½ → 3 → 3 · 6 Std. → 5½ → 4½ → 4 · 8 Std. → 7 → 6½ → 5½
const SCREEN_CHOICES = [
  { label: 'Unter 3 Std.', h: 2.5 },
  { label: '3–5 Std.', h: 4 },
  { label: '5–7 Std.', h: 6 },
  { label: '7–9 Std.', h: 8 },
  { label: 'Über 9 Std. 🫣', h: 10 },
];
const SCREEN_APPS = ['TikTok', 'Instagram', 'YouTube', 'Snapchat', 'Spiele'];
const half = (n) => Math.round(n * 2) / 2;
export function screenPlan(state) {
  const start = Number(state?.screen?.start);
  if (!start) return null;
  const goal = half(Math.max(2, start * 0.7)); // sanft: rund ein Drittel weniger
  const d = start - goal;
  // Etappen immer echt kleiner als die vorige (bei kleinen Werten sonst doppelt)
  const a = Math.max(goal, Math.min(start - 0.5, half(start - d / 3)));
  const b = Math.max(goal, Math.min(a - 0.5, half(start - (2 * d) / 3)));
  return { start, goal, a, b };
}
// Aktuelles Etappen-Ziel (je nachdem, wie weit die Main Quest ist)
function screenNext(state) {
  const p = screenPlan(state);
  const done = state.mainDone?.screen || 0;
  return done <= 1 ? p.a : done === 2 ? p.b : p.goal;
}
const fmtH = (h) => {
  const whole = Math.floor(h);
  const frac = h - whole >= 0.5 ? '½' : '';
  return `${whole || ''}${frac || (whole ? '' : '0')} Std.`;
};

import { groupQuestsFor } from './group.js';
import { DETOX_DIALOGS, detoxInfo } from './detox.js';
import { gymInfo } from './gym.js';

// 🏒 Elli: Eishockey-Tipps & nette Sätze (Selbstliebe)
const ELLI_HOCKEY = [
  'Knie beugen! Je tiefer du stehst, desto stabiler bist du – stell dir vor, du sitzt auf einem unsichtbaren Stuhl 🪑',
  'Kopf hoch beim Stickhandling. Den Puck spürst du über die Kelle – sehen musst du das Spiel 👀',
  'Stickhandling geht auch zuhause: Tennisball, Schläger, zehn Minuten vorm Fernseher. Zählt als Off-Ice-Training 🎾',
  'Beim Schuss kommt die Kraft aus dem Gewicht, nicht aus den Armen: vom hinteren aufs vordere Bein verlagern 🏒',
  'Üb den Hockey-Stopp auf deiner schwachen Seite. Auf der Lieblingsseite stoppen kann jeder 😏',
  'Rückwärts-Übersetzen: Schultern ruhig, Blick nach vorne, Druck über die Kanten ⛸️',
  'Kanten sind alles. Fahr Kurven auf Innen- und Außenkante – einbeinig, wenn du dich traust 🔄',
  'Passen: auf die Kelle zielen, nicht auf die Person. Und beim Annehmen mit dem Schläger nachgeben 🤲',
  'Balance für zuhause: beim Zähneputzen auf einem Bein stehen. Klingt albern, hilft auf dem Eis 🪥',
  'Nach dem Training: dehnen, trinken, essen. Recovery gehört zum Training – offiziell 😴',
  'Ein Fokus pro Training. Wer alles gleichzeitig verbessern will, verbessert nichts 🎯',
];
const ELLI_SELF = [
  'Du hörst Leuten richtig zu. Das können weniger, als du denkst 🤍',
  'Du bist über einen Ozean gezogen und machst da einfach dein Ding. Das ist mutig, auch wenn’s sich nicht so anfühlt 🌊',
  'Du machst aus Farbe, Papier und Kram was Schönes. Nicht jeder kann aus fast nichts was machen 🎨',
  'Empathie ist eine Superkraft. Vergiss nur nicht, dass du selbst auch auf der Liste stehst 🤍',
  'Zwei Sportarten, ein Regal voller Bastelkram und trotzdem Zeit für Freunde. Mehr Multitalent, als du zugibst 😌',
  'Dein Musikgeschmack ist objektiv gut. Das ist keine Meinung, das ist Wissenschaft 🎧',
  'Du darfst stolz auf dich sein, ohne vorher noch was leisten zu müssen. Einfach so 🤍',
  'Du bist genug. Auch an Tagen, an denen du nur auf der Couch liegst 😴',
];

// 🎁 Hanna: Mini-Main-Quest „Jesses Weihnachtsgeschenke“ – ein letzter Schritt, 350 P.
// Sichtbar bis zum Jahresende 2026; ist sie bis dahin nicht abgehakt, bleibt sie, bis sie fertig ist.
const HANNA_GIFTS_ID = 'hanna-geschenke';
function hannaGiftsVisible(s) {
  return new Date().toLocaleDateString('sv') <= '2026-12-31' || !((s.mainDone || {})[HANNA_GIFTS_ID] >= 1);
}
function hannaGifts() {
  const days = Math.round((new Date('2026-12-24') - new Date(new Date().toLocaleDateString('sv'))) / 864e5);
  const when = days > 1 ? `Noch ${days} Tage bis Heiligabend.` : days === 1 ? 'Morgen ist Heiligabend!' : days === 0 ? 'Heute ist Heiligabend!' : 'Weihnachten ist durch.';
  return {
    id: HANNA_GIFTS_ID,
    cat: 'soziales',
    icon: '🎁',
    title: 'Jesses Weihnachtsgeschenke',
    text: `Du bist fast durch – jetzt nur noch der Endspurt. ${when} 🎄`,
    note: 'Fertig machen, einpacken, gut verstecken. Und nichts verraten 🤫',
    steps: [{ label: 'Alle Geschenke für Jesse fertig 🎁', points: 350 }],
  };
}

export const PROFILES = {
  // ---------------------------------------------------------------- Jesse
  jesse: {
    avatar: 'jesse',
    tone: 'normal',
    interests: ['musik'],
    socialMedia: true,
    intro: 'jesseIntro1',
    dialogs: {
      jesseIntro1: {
        mood: 'wink',
        text: 'Hey Jesse. Irgendwie kommst du mir bekannt vor … als hätte ich dich schon tausendmal gesehen 😉',
        options: [{ label: 'Kann gut sein 😏', next: 'jesseIntro2' }],
      },
      jesseIntro2: {
        mood: 'calm',
        text: 'Ich glaub, du weißt besser als jeder andere, wie ich ticke. Also: Wenn bei mir was hakt, merkst du’s zuerst – und ich sag dir dafür, wenn du mal Pause brauchst.',
        options: [{ label: 'Deal. 🤝', next: 'jesseIntro3' }],
      },
      jesseIntro3: {
        mood: 'starry',
        text: 'Ich hab gehört, du willst mehr TikToks machen und an Gitarre & Klavier dranbleiben. Hab dir schon was hingelegt 🎸',
        options: [{ label: 'Nice, danke Kora', close: true }],
      },
      jesseKora: {
        mood: 'love',
        text: 'Ehrlich? Mit jeder neuen Version fühl ich mich ein bisschen mehr wie ich selbst. Danke dafür 💛',
        options: [
          { label: 'Was fehlt dir noch?', next: 'jesseKora2' },
          { label: 'Gern geschehen 😌', close: true },
        ],
      },
      jesseKora2: {
        mood: 'question',
        text: 'Hmm … vielleicht noch ein paar Freunde mehr, die mitspielen. Und eine Kapsel mit meinem Gesicht drauf 😄',
        options: [{ label: 'Notiert. 😉', close: true }],
      },
    },
    menu: [{ label: '🛠️ Wie fühlst du dich so, Kora?', next: 'jesseKora' }],
    lines: [
      { mood: 'love', text: 'Grüß Hanna von mir 💕' },
      { mood: 'wink', text: 'Uli hat heute bestimmt wieder was Wildes gemacht. Frag ihn mal 🤜🤛' },
      { mood: 'wink', text: 'Na, heute mal nur zum Spielen hier und nicht zum Basteln? 😉' },
      { mood: 'neutral', text: 'Falls dir was auffällt, das du anders machen würdest – du weißt ja, wie das läuft.' },
      { mood: 'cheer', text: 'Zehn Minuten Gitarre, dann darfst du wieder an deinen Projekten sitzen 🎸' },
      { mood: 'love', text: 'Ich glaub, Hanna hat heute schon gelächelt. Ich frag mich, wer da dahintersteckt 💛' },
      { mood: 'question', text: 'Kurz unter uns: Hast du heute schon was gegessen – oder nur am Bildschirm gesessen? 😄' },
      { mood: 'cheer', text: 'Wie steht’s im TikTok-Rennen gegen Laurin? 🏁 Dein Impuls für heute liegt bei den Quests.' },
    ],
    tasks: [
      { id: 'gitarre', cat: 'leben', name: 'Gitarre geübt', icon: '🎸', note: '15+ min', limit: 1,
        variants: [{ label: 'Geübt', points: 15 }] },
      { id: 'egitarre', cat: 'leben', name: 'E-Gitarre geübt', icon: '⚡', note: '15+ min', limit: 1,
        variants: [{ label: 'Geübt', points: 15 }] },
      { id: 'klavier', cat: 'leben', name: 'Klavier geübt', icon: '🎹', note: '15+ min', limit: 1,
        variants: [{ label: 'Geübt', points: 15 }] },
      { id: 'an-kora', cat: 'wissen', name: 'An Kora gearbeitet', icon: '🦘', note: '30+ min – danke! 💛', limit: 2,
        variants: [{ label: 'Gearbeitet', points: 25, decay: 10, min: 15 }] },
      { id: 'jugendfeier-app', cat: 'wissen', name: 'An der Jugendfeier-App gearbeitet', icon: '🎉', note: '30+ min', limit: 2,
        variants: [{ label: 'Gearbeitet', points: 25, decay: 10, min: 15 }] },
    ],
    quests: [
      { id: 'jesse-song', cat: 'leben', icon: '🎸', title: 'Ein ganzes Lied', points: 60,
        text: 'Lerne ein komplettes Lied auf der Gitarre – von Anfang bis Ende, ohne Spickzettel.' },
      { id: 'jesse-ideen', cat: 'soziales', icon: '💡', title: '5 TikTok-Ideen', points: 30,
        text: 'Schreib fünf TikTok-Ideen auf, die du wirklich machen willst.',
        input: { label: 'Deine fünf Ideen:', placeholder: '1. …\n2. …\n3. …\n4. …\n5. …', rows: 6 } },
      { id: 'jesse-tiktok-musik', cat: 'soziales', icon: '🎬', title: 'Gitarren-TikTok', points: 50, after: 4,
        text: 'Nimm ein TikTok mit deiner Gitarre auf. Perfekt muss es nicht sein.' },
      { id: 'jesse-tonleiter', cat: 'leben', icon: '🎹', title: 'Tonleiter', points: 40, after: 7,
        text: 'Lerne eine Tonleiter auf dem Klavier – mit beiden Händen.' },
      { id: 'jesse-hanna-song', cat: 'soziales', icon: '💛', title: 'Ein Lied für Hanna', points: 50, after: 10,
        text: 'Spiel Hanna ein Lied vor. Sie wird es lieben.' },
      { id: 'jesse-riff', cat: 'leben', icon: '⚡', title: 'Das Riff', points: 50, after: 20,
        text: 'Lerne das E-Gitarren-Riff, das du schon immer spielen wolltest.' },
      { id: 'jesse-serie', cat: 'soziales', icon: '📺', title: 'TikTok-Serie', points: 70, after: 30,
        text: 'Starte eine kleine Serie: drei Videos zum selben Thema.' },
    ],
  },

  // ---------------------------------------------------------------- Hanna
  hanna: {
    avatar: 'hanna',
    tone: 'cute',
    intro: 'hannaIntro1',
    dialogs: {
      hannaIntro1: {
        mood: 'surprised',
        text: 'Oh! Moment mal … du siehst ja fast so aus wie ich! 🥹 Dieses Lächeln – eindeutig Quokka!',
        options: [
          { label: 'Hihi, echt? 🙈', next: 'hannaIntro2' },
          { label: 'Ich BIN ein Quokka 😄', next: 'hannaIntro2' },
        ],
      },
      hannaIntro2: {
        mood: 'love',
        text: 'Ich hab eine gaaanz wichtige Frage … Willst du meine Quokka-Freundin sein? 🌸',
        options: [
          { label: 'Jaaa! 💛', set: (s) => { s.koraFriend = true; }, next: 'hannaIntro3' },
          { label: 'Na klar! 🥰', set: (s) => { s.koraFriend = true; }, next: 'hannaIntro3' },
        ],
      },
      hannaIntro3: {
        mood: 'jump',
        text: 'Yaaay! Ab jetzt sind wir offiziell Quokka-Freundinnen! 🐾💕 Ich pass ganz doll auf dich auf.',
        options: [{ label: 'Für immer! 💛', close: true }],
      },
      hannaJesse: {
        mood: 'wink',
        text: 'Ein Geheimnis? Okay … Jesse hat mich gebaut. Eigentlich nur für dich. Psst, das hast du nicht von mir 🤫💛',
        options: [{ label: '🥹🥹🥹', close: true }],
      },
    },
    menu: [{ label: '💌 Verrat mir ein Geheimnis', next: 'hannaJesse' }],
    lines: [
      { mood: 'love', text: 'Grüß Jesse von mir! Und sag ihm, er soll seine Quests machen 💕' },
      { mood: 'love', text: 'Meine liebste Quokka-Freundin ist da! 🌸💕' },
      { mood: 'cheer', text: 'Du strahlst heute wieder wie ein kleines Quokka ☀️' },
      { mood: 'starry', text: 'Kleine Quests, großes Lächeln – das ist unser Ding 💕' },
      { mood: 'wink', text: 'Quokka-Regel Nr. 1: Immer lächeln. Nr. 2: Snacks. Nr. 3: Quests 😋' },
      { mood: 'wink', text: 'Na, Frau Managerin? Jesse wartet auf seinen Auftrag des Tages 💼' },
    ],
    specials: [
      { id: 'jesse-gruss', after: 3, mood: 'love', button: '🥹 Awww',
        text: 'Psst … ich soll dir was von Jesse ausrichten: Er hat dich gaaanz dolle lieb – und du bist ein kleiner Stinker 🙈💛' },
      { id: 'hanna-pups', after: 0, mood: 'wink', button: 'Hey! 😤💨',
        text: 'Hanna, ich muss dir was sagen … und es ist wissenschaftlich bewiesen: Du bist ein Pups 💨🙈 Ein ganz süßer, aber ein Pups. Sorry, Quokka-Ehrenwort 🐾💛' },
    ],
    quests: [
      { id: 'hanna-selfie', cat: 'soziales', icon: '😁', title: 'Quokka-Selfie', points: 30,
        text: 'Schick Jesse ein Selfie mit deinem breitesten Quokka-Lächeln.' },
      { id: 'hanna-date', cat: 'soziales', icon: '💕', title: 'Date-Planerin', points: 45, after: 7,
        text: 'Plane ein kleines Date für dich und Jesse – du entscheidest alles!' },
      { id: 'hanna-brief', cat: 'leben', icon: '💌', title: 'Ein echter Brief', points: 45, after: 14,
        text: 'Schreib jemandem, den du lieb hast, einen Brief. Auf Papier! ✉️' },
      { id: 'hanna-picknick', cat: 'soziales', icon: '🧺', title: 'Picknick', points: 50, after: 30,
        text: 'Mach ein Picknick – mit Decke, Snacks und ganz viel guter Laune.' },
      { id: 'hanna-cyberpunk1', cat: 'soziales', icon: '🌆', title: 'Cyberpunk für Jesse – Staffel 1', points: 150,
        text: 'Guck Cyberpunk, Staffel 1. Jesse wünscht sich das sooo sehr 🥺' },
      { id: 'hanna-cyberpunk2', cat: 'soziales', icon: '🌃', title: 'Cyberpunk für Jesse – Staffel 2', points: 150, requires: 'hanna-cyberpunk1',
        text: 'Staffel 1 geschafft – jetzt kommt Staffel 2!' },
    ],
    // Main Quests: Mini-Quest Weihnachtsgeschenke (Dez. 2026, nur noch der Endspurt) + Jesses Bücher.
    // Bücher-Punkte nach Lesezeit: Manga-Band ≈ 1 h → 25 P, Buch ≈ 8 h → 120 P, Abschluss mit Bonus.
    main: (s) => [
      ...(hannaGiftsVisible(s) ? [hannaGifts()] : []),
      {
        id: 'hanna-buecher',
        cat: 'wissen',
        icon: '📚',
        title: 'Jesses Bücher',
        text: 'Lies dich einmal durch Jesses Regal: 11 Bände Chainsaw Man, dann Lichter unter London, Verlorene Städte, Vergessene Sterne und Schlammlerche.',
        note: 'Ein Häkchen pro fertigem Band. Danach darfst du Jesse alles erzählen – auch was doof war 😄',
        steps: [
          ...Array.from({ length: 10 }, (_, i) => ({ label: `Chainsaw Man Band ${i + 1} 🪚`, points: 25 })),
          { label: 'Chainsaw Man Band 11 – alle Mangas durch! 🪚🔥', points: 40 },
          { label: 'Lichter unter London 🌃', points: 120 },
          { label: 'Verlorene Städte 🏚️', points: 120 },
          { label: 'Vergessene Sterne ✨', points: 120 },
          { label: 'Schlammlerche – Regal komplett! 🐦🏆', points: 150 },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- Laurin
  laurin: {
    avatar: 'laurin',
    tone: 'calm',
    stoned: true, // Kora ist bei Laurin manchmal ganz entspannt unterwegs 🌿 (siehe kora.js)
    interests: ['kreativ'],
    intro: 'laurinIntro1',
    dialogs: {
      laurinIntro1: {
        mood: 'neutral',
        text: 'Hallo Laurin. Ich bin Kora. Ich halt mich kurz: Quests machen, Punkte sammeln, ein bisschen besser werden.',
        options: [{ label: 'Klingt vernünftig.', next: 'laurinIntro2' }],
      },
      laurinIntro2: {
        mood: 'wink',
        text: 'Ich hab dir schon „Der Philosoph“ hingelegt – du weißt bestimmt, was gemeint ist. Und ein paar Zeichen-Aufgaben. Wäre schade, wenn der Stift einstaubt ✏️',
        options: [{ label: 'Ich weiß genau, was gemeint ist.', close: true }],
      },
    },
    lines: [
      { mood: 'wink', text: 'Chef-Update: Ist die Crew heute brav? 🎪' },
      { mood: 'neutral', text: 'Zehn Minuten Skizzieren? Der Stift wartet. ✏️' },
      { mood: 'calm', text: 'Gute Gestaltung fängt mit einer schlechten ersten Skizze an.' },
      { mood: 'wink', text: 'Heute schon philosophiert?' },
      { mood: 'neutral', text: 'Eigene Wohnung, eigene Regeln – und eigene Quests.' },
      { mood: 'wink', text: 'Jesse will auch auf 10k. Nur so als Info. 🏁' },
    ],
    tasks: [
      { id: 'philosoph', cat: 'leben', name: 'Der Philosoph', icon: '🗿', note: 'du weißt schon', daily: true,
        variants: [{ label: 'Erledigt', points: 15 }] },
      { id: 'skizze', cat: 'leben', name: 'Skizziert', icon: '✏️', note: '10+ min', limit: 2,
        variants: [{ label: 'Gezeichnet', points: 15, decay: 5, min: 10 }] },
    ],
    quests: [
      { id: 'laurin-uli', cat: 'soziales', icon: '✏️', title: 'Porträt: Uli', points: 40,
        text: 'Zeichne Uli und schick ihm das Bild. Füße optional.' },
      { id: 'laurin-farbe', cat: 'leben', icon: '🎨', title: 'Mit Farbe', points: 35,
        text: 'Mal mal wieder richtig – Aquarell, Acryl, Gouache, egal.' },
      { id: 'laurin-redesign', cat: 'leben', icon: '📐', title: 'Redesign', points: 40, after: 5,
        text: 'Nimm ein Alltagsobjekt und skizziere, wie du es gestalten würdest.' },
      { id: 'laurin-skizzenbuch', cat: 'leben', icon: '📓', title: 'Skizzenbuch', points: 45, after: 10,
        text: 'Fülle fünf Seiten im Skizzenbuch. Thema frei.' },
      { id: 'laurin-wohnung', cat: 'struktur', icon: '🛋️', title: 'Eine Ecke neu', points: 50, after: 15,
        text: 'Gestalte eine Ecke deiner Wohnung neu – Licht, Anordnung, Details.' },
      { id: 'laurin-urban', cat: 'leben', icon: '🏛️', title: 'Urban Sketching', points: 45, after: 25,
        text: 'Setz dich draußen hin und zeichne ein Gebäude.' },
      { id: 'laurin-geschenk', cat: 'soziales', icon: '🖼️', title: 'Ein Geschenk', points: 60, after: 40,
        text: 'Zeichne ein Porträt von Jesse & Hanna und schenk es ihnen.' },
    ],
  },

  // ---------------------------------------------------------------- Uli
  uli: {
    avatar: 'uli',
    tone: 'normal',
    interests: ['musik'],
    intro: 'uliIntro1',
    dialogs: {
      uliIntro1: {
        mood: 'wink',
        text: 'Hi Uli! 👋 Ich bin Kora. Mir wurde da was über dich erzählt … über Füße. 🦶',
        options: [
          { label: 'Das ist eine LÜGE 😤', next: 'uliIntro2' },
          { label: '… wer hat das erzählt?!', next: 'uliIntro2' },
        ],
      },
      uliIntro2: {
        mood: 'calm',
        text: 'Schon gut, schon gut … ich sag ja nix. *guckt unauffällig auf deine Socken* 👀',
        options: [{ label: 'Können wir einfach anfangen?', next: 'uliIntro3' }],
      },
      uliIntro3: {
        mood: 'cheer',
        text: 'Klar! Ich hab dir sogar eine Main Quest vorbereitet: Der Bass von deinem Dad wartet auf dich 🎸',
        options: [{ label: 'Okay, das ist cool', close: true }],
      },
      uliFeet: {
        mood: 'wink',
        text: 'Ich? Über Füße reden? Niemals. DU hast angefangen. In deinen Gedanken. 🦶',
        options: [
          { label: 'Ich hasse dich 😂', next: 'uliFeet2' },
          { label: 'Okay, fair 😐', close: true },
        ],
      },
      uliFeet2: {
        mood: 'love',
        text: 'Ich hab dich auch lieb, Uli 💛 … und deine Füße.',
        options: [{ label: '😑', close: true }],
      },
      // --- Zauberküche
      uliWork: {
        mood: 'sad',
        text: 'Oh nein … war die Zauberküche wieder anstrengend? 🪄🍳 Erzähl, was war los?',
        options: [
          { label: 'Stress pur 😮‍💨', next: 'uliWorkStress' },
          { label: 'Die Leute … 🙄', next: 'uliWorkPeople' },
          { label: 'Ging eigentlich 🤷', next: 'uliWorkOk' },
        ],
      },
      uliWorkStress: {
        mood: 'love',
        text: 'Komm her, virtuelle Quokka-Umarmung 🫂 Du hast die Schicht überlebt – das allein ist schon eine Quest wert. Füße hoch (ja, ich weiß 🦶) und durchatmen.',
        options: [{ label: 'Danke Kora 💛', close: true }],
      },
      uliWorkPeople: {
        mood: 'wink',
        text: 'Wenn ich zaubern könnte, würde ich sie alle in Quokkas verwandeln. Dann wären sie wenigstens süß 🪄🐾',
        options: [{ label: 'Haha, bitte mach das', close: true }],
      },
      uliWorkOk: {
        mood: 'cheer',
        text: 'Ein „ging eigentlich“ in der Zauberküche? Das ist ja quasi Magie! ✨ Ich bin stolz.',
        options: [{ label: '😌', close: true }],
      },
      // --- Bachelorarbeit
      uliBa: {
        mood: 'question',
        text: 'Uli … darf ich was fragen? Wie läuft’s eigentlich mit der Bachelorarbeit? 👀',
        options: [
          { label: 'Mit der was? 🫣', next: 'uliBaDeny' },
          { label: 'Ich fang morgen an. Echt.', next: 'uliBaMorgen' },
          { label: 'Ich hab heute dran gesessen!', next: 'uliBaYes' },
        ],
      },
      uliBaDeny: {
        mood: 'surprised',
        text: 'Ach stimmt, die existiert ja offiziell nicht 🤫 Genau wie der Dino unter deinem Bett. Aber falls sie doch mal existiert – 25 Minuten reichen schon für einen Anfang.',
        options: [{ label: 'Ich hab nichts gehört 🙉', close: true }],
      },
      uliBaMorgen: {
        mood: 'wink',
        text: '„Morgen“ ist mein Lieblingstag! Der war gestern auch schon morgen 😏 Wie wär’s mit 10 Minuten heute? Nur Dokument öffnen. Mehr nicht.',
        options: [{ label: '… okay, 10 Minuten', close: true }, { label: 'Nein 🦖', close: true }],
      },
      uliBaYes: {
        mood: 'starry',
        text: 'WAS?! Sie existiert?! 😱🎉 Uli, ich bin so stolz! Trag es gleich als „Bachelorarbeit“ ein, das gibt Extrapunkte!',
        options: [{ label: 'Ich bin ein Held 🦸', close: true }],
      },
      // --- Dinos
      uliAuto: {
        mood: 'question',
        text: 'Uli. Ehrlich jetzt: Wie war die Fahrt heute? 🚗',
        options: [
          { label: 'Ohne Zwischenfälle 😎', next: 'uliAutoGut' },
          { label: 'Jemand hat gehupt …', next: 'uliAutoHup' },
          { label: 'Ich bin lieber nicht gefahren 🫣', next: 'uliAutoNix' },
        ],
      },
      uliAutoGut: {
        mood: 'starry',
        text: 'Ohne Zwischenfälle?! Ich trag das sofort in die Chroniken ein. Uli, der sichere Fahrer. Klingt noch komisch, aber wir arbeiten dran 🏆',
        options: [{ label: 'Danke 😤', close: true }],
      },
      uliAutoHup: {
        mood: 'wink',
        text: 'Hupen ist nur Applaus von Leuten, die dich nicht verstehen 😏 … Okay, vielleicht doch: Blinker, Schulterblick, nicht im Kreisel stehen bleiben. Nur so ein Tipp.',
        options: [{ label: 'Ich blinke IMMER', close: true }],
      },
      uliAutoNix: {
        mood: 'calm',
        text: 'Auch eine Strategie! Aber Übung macht den Meister – heute vielleicht eine kleine Runde auf einem leeren Parkplatz? 🅿️',
        options: [{ label: 'Vielleicht …', close: true }],
      },
      uliDino: {
        mood: 'starry',
        text: () => `🦖 Dino-Fakt: ${pickRandom(DINO_FACTS)}`,
        options: [
          { label: '🦕 Noch einer!', next: 'uliDino' },
          { label: 'Dinos > alles', close: true },
        ],
      },
    },
    menu: [
      { label: '🦶 Warum redest du ständig über Füße?', next: 'uliFeet' },
      { label: '🪄 Die Arbeit war heute nervig …', next: 'uliWork' },
      { label: '🦖 Erzähl mir was über Dinos!', next: 'uliDino' },
      { label: '📚 Frag mich nach der Bachelorarbeit', next: 'uliBa' },
      { label: '🚗 Wie war die Fahrt heute?', next: 'uliAuto' },
    ],
    lines: [
      { mood: 'love', text: 'Jesse vermisst dich. Hat er nicht gesagt, aber ich spür so was 🤜🤛' },
      { mood: 'wink', text: 'Uli! Schon die Füße hochgelegt heute? 🦶 … rein entspannungstechnisch natürlich.' },
      { mood: 'surprised', text: 'Ich hab gehört, Zehen sind dein Lieblings-Körperteil. Nur ein Gerücht! 👀' },
      { mood: 'question', text: 'Barfuß oder Socken heute? Frag für einen Freund 🧦' },
      { mood: 'wink', text: 'Kleine Quest gefällig? Kannst sie auch mit dem großen Zeh antippen 🦶😏' },
      { mood: 'calm', text: 'Heute Zauberküche? Ich drück dir die Pfoten, dass alle nett sind 🪄🐾' },
      { mood: 'cheer', text: 'Schicht überlebt? Dann bist du offiziell ein Zauberer 🧙 (Magdeburgs bester!)' },
      { mood: 'love', text: 'Grüß Gritt mal von mir! Und trink nen Käffchen mit ihr ☕💛' },
      { mood: 'wink', text: 'Wie geht’s Max? Hast du ihn heute schon genervt? Wäre schade drum 😈' },
      { mood: 'question', text: 'Kurze Frage … die Bachelorarbeit. Existiert die schon? 👀📚' },
      { mood: 'surprised', text: 'Gerücht aus Magdeburg: Ulis Bachelorarbeit wurde zuletzt 2019 gesichtet. Unbestätigt. 🕵️' },
      { mood: 'starry', text: 'RAWR! 🦖 Das heißt auf Dino: „Du schaffst heute alles“.' },
      { mood: 'cheer', text: 'Ein T-Rex hätte die Quests heute nicht geschafft. Zu kurze Arme. Du schon! 🦖💪' },
      { mood: 'wink', text: 'Lieblingsdino? Ich tippe auf alle. Hab ich recht? 🦕' },
      { mood: 'surprised', text: 'Gerücht aus Magdeburg: Der Blinker in Ulis Auto ist noch originalverpackt 🚗👀' },
      { mood: 'wink', text: 'Uli, ein Stegosaurus fährt entspannter Auto als du. Und der hat ein Gehirn so groß wie eine Walnuss 🦕🚗' },
      { mood: 'calm', text: 'Fahr-Tipp des Tages: Abstand halten. Der Vordermann ist kein Dino, den du jagen musst 🦖' },
    ],
    specials: [
      { id: 'uli-ba-geist', after: 4, mood: 'surprised', button: '👻 Ich hab nichts gesehen',
        text: 'Uli, ich muss dir was sagen … ich hab heute Nacht einen Geist gesehen. Er hat „Kapitel 1“ geflüstert und ist dann wieder verschwunden. 👻📚' },
      { id: 'uli-dino-tag', after: 12, mood: 'starry', button: '🦖 RAWR!',
        text: 'Ich hab beschlossen: Heute ist offiziell Uli-Dino-Tag 🦖🦕 Alle Quests zählen doppelt so laut.' },
    ],
    tasks: [
      { id: 'zauberkueche', cat: 'struktur', name: 'Schicht in der Zauberküche überlebt', icon: '🪄', note: 'jede Schicht zählt', limit: 1,
        variants: [{ label: 'Überlebt', points: 15 }] },
      { id: 'bachelorarbeit', cat: 'wissen', name: 'An der Bachelorarbeit gesessen', icon: '📚', note: '25+ min – ja, die gibt’s', limit: 2,
        variants: [{ label: 'Gesessen', points: 25, decay: 10, min: 15 }] },
      { id: 'gritt-kaffee', cat: 'soziales', name: 'Käffchen mit Gritt', icon: '☕', note: 'Mama-Zeit', limit: 1,
        variants: [{ label: 'Getrunken', points: 15 }] },
      { id: 'uli-fahrt', cat: 'struktur', name: 'Entspannt Auto gefahren', icon: '🚗', note: 'Blinker, Abstand, keiner hat gehupt', limit: 1,
        variants: [{ label: 'Gefahren', points: 10 }] },
    ],
    quests: [
      { id: 'uli-max', cat: 'soziales', icon: '😈', title: 'Max mal so richtig dick aufn Sack gehen', points: 35,
        text: 'Dein Bruder Max hat es verdient. Nerv ihn heute so richtig – liebevoll natürlich. (Ein bisschen.)' },
      { id: 'uli-gritt-anruf', cat: 'soziales', icon: '📞', title: 'Gritt anrufen', points: 25,
        text: 'Ruf Gritt einfach so an. Ohne Grund. Mamas lieben das.' },
      { id: 'uli-ba-ordner', cat: 'wissen', icon: '📂', title: 'Der Ordner', points: 30, after: 2,
        text: 'Leg einen Ordner „Bachelorarbeit“ an. Mehr nicht. Er muss nur … existieren.' },
      { id: 'uli-dino-doku', cat: 'wissen', icon: '🦖', title: 'Dino-Doku-Abend', points: 30, after: 3,
        text: 'Schau eine Dino-Doku. Für die Bildung. Und weil Dinos einfach geil sind.' },
      { id: 'uli-gritt-kochen', cat: 'soziales', icon: '🍲', title: 'Mit Gritt kochen', points: 45, after: 8,
        text: 'Koch mit Gritt zusammen – oder lass dir ihr bestes Rezept zeigen.' },
      { id: 'uli-max-2', cat: 'soziales', icon: '🎭', title: 'Max, die Fortsetzung', points: 40, after: 16,
        text: 'Max hat sich gerade erholt? Perfekt. Runde zwei. Kreativität wird belohnt 😈' },
      { id: 'uli-museum', cat: 'leben', icon: '🦕', title: 'Ab ins Museum', points: 50, after: 18,
        text: 'Besuch ein Naturkundemuseum mit Dino-Skeletten. Magdeburg hat eins! 🦴' },
      { id: 'uli-gritt-ausflug', cat: 'soziales', icon: '🌳', title: 'Ausflug mit Gritt', points: 55, after: 28,
        text: 'Mach mit Gritt einen kleinen Ausflug – Spaziergang, Café, irgendwas Schönes.' },
      { id: 'uli-zauber-urlaub', cat: 'leben', icon: '🏖️', title: 'Zauberküchen-Pause', points: 40, after: 35,
        text: 'Plan einen freien Tag, an dem du NICHTS mit Arbeit zu tun hast. Kein Handy-Check. Gar nix.' },

      { id: 'uli-playlist', cat: 'soziales', icon: '🎧', title: 'Eine vernünftige Playlist', points: 40,
        text: 'Erstelle eine vernünftige Spotify-Playlist: mit Namen, Cover und mindestens 20 Songs, die du wirklich feierst.' },
      { id: 'uli-socken', cat: 'soziales', icon: '🧦', title: 'Socken-Check', points: 25, after: 5,
        text: 'Schick Jesse ein Foto deiner heutigen Socken. Für die Wissenschaft.' },
      { id: 'uli-playlist-teilen', cat: 'soziales', icon: '🎶', title: 'Playlist teilen', points: 30, after: 10,
        text: 'Teil deine Playlist mit der Gruppe und lass sie bewerten.' },
      { id: 'uli-fussbad', cat: 'leben', icon: '🛁', title: 'Wellness-Abend', points: 30, after: 21,
        text: 'Gönn dir ein Fußbad. Einfach so. Niemand muss es wissen. 🦶' },
      { id: 'uli-einparken', cat: 'struktur', icon: '🅿️', title: 'Einpark-Training', points: 35, after: 1,
        text: 'Such dir einen leeren Parkplatz und park zehnmal ein – vorwärts, rückwärts, seitlich. Keine Zuschauer nötig.' },
      { id: 'uli-schulterblick', cat: 'struktur', icon: '👀', title: 'Schulterblick-Tag', points: 25, after: 4,
        text: 'Einen Tag lang bei jedem Abbiegen und Spurwechsel: Blinker UND Schulterblick. Jedes. Einzelne. Mal.' },
      { id: 'uli-tempo', cat: 'struktur', icon: '🚦', title: 'Schild-Treue', points: 30, after: 9,
        text: 'Eine ganze Fahrt exakt nach Tempolimit. Nicht drüber, nicht schleichen. Einfach … normal.' },
      { id: 'uli-beifahrer', cat: 'soziales', icon: '🧑‍✈️', title: 'Beifahrer-Bewertung', points: 35, after: 14,
        text: 'Nimm jemanden mit und lass dir nach der Fahrt ehrlich eine Note geben. Ehrlich!',
        input: { label: 'Welche Note gab’s (und warum)?', placeholder: 'z. B. 3+, „zu spät gebremst“ …', rows: 2 } },
    ],
    main: [
      {
        id: 'bass',
        cat: 'leben',
        icon: '🎸',
        title: 'Der Bass von deinem Dad',
        text: 'Irgendwo liegt er noch … Zeit, ihn rauszukramen und zum Leben zu erwecken.',
        steps: [
          { label: 'Bass gefunden & entstaubt', points: 40 },
          { label: 'Saiten gecheckt & gestimmt', points: 60 },
          { label: 'Erstes Riff gelernt', points: 100 },
          { label: 'Ein ganzes Lied gespielt 🎸', points: 300 },
        ],
      },
      {
        id: 'bachelor',
        cat: 'wissen',
        icon: '📚',
        title: 'Die Bachelorarbeit (existiert nicht)',
        text: 'Es gibt Gerüchte über eine Bachelorarbeit. Niemand hat sie je gesehen. Zeit, sie aus dem Nebel zu holen 👻',
        note: 'Schritt für Schritt. Jede Etappe zählt – auch die kleinen.',
        steps: [
          { label: 'Zugegeben, dass sie existiert 🫣', points: 30 },
          { label: 'Thema in einem Satz aufgeschrieben', points: 60 },
          { label: 'Gliederung steht', points: 100 },
          { label: 'Die erste Seite ist geschrieben', points: 120 },
          { label: 'Die Hälfte ist geschafft', points: 250 },
          { label: 'Abgegeben!!! 🎓🦖', points: 600 },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- Charly
  charly: {
    avatar: 'charly',
    tone: 'cute',
    school: true, // 12. Klasse, Abi 2027
    interests: ['kreativ'],
    intro: 'charlyIntro1',
    dialogs: {
      charlyIntro1: {
        mood: 'surprised',
        text: 'Ohhh! Du bist ja fast so groß wie ich! 🤏 Endlich jemand auf Augenhöhe!',
        options: [
          { label: 'Hey! 😤', next: 'charlyIntro2' },
          { label: 'Klein, aber oho! 💪', next: 'charlyIntro2' },
        ],
      },
      charlyIntro2: {
        mood: 'wink',
        text: 'Hihi, das war ein Kompliment! Die Kleinsten haben die größten Herzen 💕',
        options: [{ label: 'Okay, verziehen 😄', next: 'charlyIntro3' }],
      },
      charlyIntro3: {
        mood: 'starry',
        text: 'Und ich hab gehört, du willst einen Backflip lernen?! 🤸 Dafür gibt’s eine Main Quest mit gaaanz vielen Punkten. Aber versprich mir: immer mit Matte, Trampolin oder jemandem, der sichert!',
        options: [{ label: 'Versprochen! 🤞', close: true }],
      },
    },
    lines: [
      { mood: 'love', text: 'Schon Elli geschrieben heute? Über den Ozean geht’s nur mit Nachrichten 💜' },
      { mood: 'love', text: 'Grüß Jannik von mir! Und sag ihm, er soll dich beim Abi-Lernen nicht ablenken 😏💕' },
      { mood: 'wink', text: 'Jannik darf beim Backflip zuschauen. Aber nur, wenn er klatscht 🤸💕' },
      { mood: 'cheer', text: 'Kleine Bastel-Pause gefällig? ✂️✨' },
      { mood: 'starry', text: 'Bald heißt es: „Ich flippe!“ 🤸💕' },
      { mood: 'love', text: 'Wir zwei Kleinen rocken das heute 💪✨' },
      { mood: 'wink', text: 'Klein sein hat Vorteile: Man ist schneller wieder oben beim Backflip 😏' },
      { mood: 'starry', text: 'Erst Abi, dann Backflip zur Feier. Das wird legendär 🎓🤸' },
      { mood: 'love', text: 'Kleine Lunge, großes Herz: Heute vape-frei? Ich glaub an dich 🚭💕' },
      ...ABI_LINES,
      ...VAPE_LINES,
    ],
    tasks: [
      { id: 'basteln', cat: 'leben', name: 'Gebastelt', icon: '✂️', note: '15+ min', limit: 2,
        variants: [{ label: 'Gebastelt', points: 15, decay: 5, min: 10 }] },
      ...ABI_TASKS,
      ...VAPE_TASKS,
    ],
    quests: [
      { id: 'charly-geschenk', cat: 'soziales', icon: '🎁', title: 'Ein Geschenk für Uli', points: 40,
        text: 'Bastle ein kleines Geschenk für Uli. (Socken-Motiv wäre lustig 🧦)' },
      { id: 'charly-kranich', cat: 'leben', icon: '🕊️', title: 'Origami-Kranich', points: 30,
        text: 'Neuer Bastel-Skill: Falte einen Origami-Kranich.' },
      { id: 'charly-armband', cat: 'soziales', icon: '🧶', title: 'Freundschaftsarmband', points: 40, after: 5,
        text: 'Knüpfe ein Freundschaftsarmband – und verschenk es.' },
      { id: 'charly-upcycling', cat: 'leben', icon: '♻️', title: 'Upcycling', points: 35, after: 12,
        text: 'Bastle etwas Hübsches aus Verpackungen oder Recycling-Material.' },
      { id: 'charly-karte', cat: 'soziales', icon: '💌', title: 'Pop-up-Karte', points: 40, after: 20,
        text: 'Gestalte eine Pop-up-Karte für jemanden, den du magst.' },
      { id: 'charly-naehen', cat: 'leben', icon: '🪡', title: 'Nähen lernen', points: 35, after: 35,
        text: 'Lerne eine Naht von Hand – und flick damit etwas.' },
      ...ABI_QUESTS,
      ...VAPE_QUESTS,
    ],
    main: [
      {
        id: 'backflip',
        cat: 'sport',
        icon: '🤸',
        title: 'Der Backflip',
        text: 'Damit du endlich sagen kannst „Ich flippe!“ – und dann wirklich flippst.',
        note: 'Immer mit Matte, Trampolin oder jemandem, der sichert. Kein Genickbruch, bitte! 🙏',
        steps: [
          { label: 'Saubere Rolle rückwärts', points: 60 },
          { label: 'Handstand an der Wand (10 Sek.)', points: 80 },
          { label: 'Brücke aus dem Stand (mit Hilfe)', points: 100 },
          { label: 'Backflip auf dem Trampolin', points: 160 },
          { label: 'Der echte Backflip – ICH FLIPPE! 🤸', points: 800 },
        ],
      },
      ABI_MAIN,
    ],
    menu: [{ label: '🚨 Craving-SOS', next: 'cravingSos' }],
  },

  // ---------------------------------------------------------------- Alina
  alina: {
    avatar: 'alina',
    tone: 'cute',
    school: true, // 12. Klasse, Abi 2027
    interests: ['kochen'],
    intro: 'alinaIntro1',
    dialogs: {
      alinaIntro1: {
        mood: 'cheer',
        text: 'Hi Alina! 🌸 Ich bin Kora. Ich hab gehört, du lässt nie einen Teller voll zurück – Respekt! 🍝',
        options: [{ label: 'Hehe, stimmt 😋', next: 'alinaIntro2' }],
      },
      alinaIntro2: {
        mood: 'love',
        text: 'Dann verstehen wir uns super. Quokkas lieben Snacks nämlich auch! 💕',
        options: [{ label: 'Snack-Buddies! 🍪', close: true }],
      },
    },
    lines: [
      { mood: 'love', text: 'Schon was Leckeres gegessen heute? 🍝💕' },
      { mood: 'love', text: 'Grüß Theo von mir! Hat er schon mal was von dir gekocht bekommen? 👩‍🍳💕' },
      { mood: 'wink', text: 'Theo weiß hoffentlich, dass dein Teller immer leer wird. Und seiner manchmal auch 😏🍝' },
      { mood: 'wink', text: 'Kleine Quest, großer Snack danach? 😋' },
      { mood: 'cheer', text: 'Du schaffst das, Süße! 🌸' },
      { mood: 'starry', text: 'Heute Training? Bagger, Pritsche, Schmetterball – und danach Snacks! 🏐' },
      { mood: 'cheer', text: 'Ein Ass von dir und ich flipp aus! 🏐💥' },
      { mood: 'wink', text: 'Quokkas wären mies im Volleyball. Zu kurze Arme. Deshalb feuer ich dich an 📣' },
      { mood: 'love', text: 'Volleyball, Abi UND gut essen – du bist ein Multitalent 💕' },
      ...ABI_LINES,
    ],
    tasks: [
      { id: 'volleyball', cat: 'sport', name: 'Volleyball', icon: '🏐', limit: 1,
        variants: [
          { label: 'Training', points: 30 },
          { label: 'Spiel / Turnier', points: 40 },
        ] },
      { id: 'aufschlag', cat: 'sport', name: 'Aufschläge geübt', icon: '🎯', note: '20 Stück', limit: 2,
        variants: [{ label: '20 Aufschläge', points: 10 }] },
      { id: 'wandpass', cat: 'sport', name: 'Pritschen & Baggern an der Wand', icon: '🧱', note: '10+ min', limit: 1,
        variants: [{ label: 'Geübt', points: 12 }] },
      { id: 'sprungkraft', cat: 'sport', name: 'Sprungkraft-Training', icon: '🦘', note: 'Squat Jumps, Box Jumps …', limit: 1,
        variants: [{ label: 'Gemacht', points: 15 }] },
      ...ABI_TASKS,
    ],
    quests: [
      { id: 'alina-ass', cat: 'sport', icon: '💥', title: 'Das Ass', points: 40,
        text: 'Schlag im Training oder Spiel ein Ass – einen Aufschlag, den keiner annimmt.' },
      { id: 'alina-video', cat: 'sport', icon: '📹', title: 'Profi-Analyse', points: 30, after: 3,
        text: 'Schau dir ein Profi-Volleyballspiel an und achte nur auf deine Position. Was machen die anders?' },
      { id: 'alina-team', cat: 'soziales', icon: '🍕', title: 'Teamabend', points: 45, after: 6,
        text: 'Organisier einen Abend mit deinem Volleyball-Team – Pizza, Spiele, gute Laune.' },
      { id: 'alina-flatter', cat: 'sport', icon: '🍃', title: 'Flatteraufschlag', points: 50, after: 12,
        text: 'Lerne einen sauberen Flatteraufschlag – der Ball soll wackeln wie ein Quokka beim Hüpfen.' },
      { id: 'alina-beach', cat: 'sport', icon: '🏖️', title: 'Beach-Tag', points: 50, after: 25,
        text: 'Spiel einmal Beachvolleyball – Sand zwischen den Zehen inklusive.' },
      ...ABI_QUESTS,
      { id: 'alina-rezept', cat: 'leben', icon: '🍳', title: 'Neues Rezept', points: 40,
        text: 'Koch ein Gericht, das du noch nie gemacht hast.' },
      { id: 'alina-cafe', cat: 'soziales', icon: '☕', title: 'Neues Lieblingscafé', points: 40, after: 7,
        text: 'Probier mit jemandem ein Café oder Restaurant aus, in dem du noch nie warst.' },
      { id: 'alina-teller', cat: 'soziales', icon: '📸', title: 'Teller des Tages', points: 25, after: 14,
        text: 'Fotografier dein schönstes Essen und schick es jemandem, der jetzt neidisch wird 😋' },
    ],
    main: [
      {
        id: 'sprungaufschlag',
        cat: 'sport',
        icon: '🏐',
        title: 'Der Sprungaufschlag',
        text: 'Anlauf, Absprung, BAM. Der Aufschlag, vor dem alle Angst haben.',
        steps: [
          { label: 'Aufschlag von oben sitzt sicher', points: 60 },
          { label: 'Anlauf & Absprung ohne Ball geübt', points: 80 },
          { label: 'Erster Sprungaufschlag übers Netz', points: 150 },
          { label: '5 von 10 landen im Feld', points: 250 },
          { label: 'Sprungaufschlag im echten Spiel 🔥', points: 400 },
        ],
      },
      ABI_MAIN,
    ],
  },

  // ---------------------------------------------------------------- Rebecca
  // Kora hat hier Baddie-Energie: erwachsen, selbstbewusst, trocken – nicht verspielt.
  rebecca: {
    avatar: 'rebecca',
    tone: 'baddie',
    interests: ['gaming'],
    socialMedia: true,
    intro: 'rebeccaIntro1',
    dialogs: {
      rebeccaIntro1: {
        mood: 'wink',
        text: 'Ohh, bist du Rebecca? Die, von der alle reden? Ich hab’s sofort erkannt: blaue Haare, dicke Titten 😏💙',
        options: [
          { label: 'Hahaha, erwischt 💅', next: 'rebeccaIntro1b' },
          { label: 'Wer hat dir das erzählt?! 😂', next: 'rebeccaIntro1b' },
        ],
      },
      rebeccaIntro1b: {
        mood: 'wink',
        text: 'Ich hab meine Quellen 🤫 Und angeblich bist du auch die Frau, die früher live gegangen ist, als wär’s nichts.',
        options: [
          { label: 'Früher, ja …', next: 'rebeccaIntro2' },
          { label: 'Gerüchte stimmen 💅', next: 'rebeccaIntro2' },
        ],
      },
      rebeccaIntro2: {
        mood: 'calm',
        text: 'Kein Druck, kein Follower-Wahn. Wir machen dein Setup wieder ready, du gehst ein paar Mal live – und dann gucken wir weiter. Kleine Schritte, große Ausstrahlung.',
        options: [{ label: 'Klingt machbar.', next: 'rebeccaIntro3' }],
      },
      rebeccaIntro3: {
        mood: 'starry',
        text: 'Main Quest liegt bereit: „Back on Air“ 🎙️ Und ich bin ab jetzt dein Hype-Girl. Gewöhn dich dran.',
        options: [{ label: 'Let’s go 🔥', close: true }],
      },
      rebeccaHype: {
        mood: 'wink',
        text: () => pickRandom(BADDIE_HYPE),
        options: [
          { label: '💅 Mehr davon', next: 'rebeccaHype' },
          { label: 'Ich weiß 😌', close: true },
        ],
      },
      rebeccaStream: {
        mood: 'question',
        text: 'Ehrliche Frage: Was hält dich gerade am meisten vom nächsten Stream ab?',
        options: [
          { label: 'Keine Zeit', next: 'rebeccaStreamZeit' },
          { label: 'Keine Idee, was ich streamen soll', next: 'rebeccaStreamIdee' },
          { label: 'Ich bin aus der Übung', next: 'rebeccaStreamUebung' },
        ],
      },
      rebeccaTinder: {
        mood: 'question',
        text: 'Okay, Tinder-Update. Wie schlimm ist es heute? 💔',
        options: [
          { label: 'Wieder ein Totalausfall', next: 'rebeccaTinderNope' },
          { label: 'Einer war … okay?!', next: 'rebeccaTinderOk' },
          { label: 'Ich lösch die App', next: 'rebeccaTinderWeg' },
          { label: 'Der hat mir WAS geschickt?!', next: 'rebeccaTinderCreep' },
        ],
      },
      rebeccaTinderNope: {
        mood: 'wink',
        text: () => pickRandom(TINDER_JOKES),
        options: [
          { label: '😂 Noch einer', next: 'rebeccaTinderNope' },
          { label: 'Männer, ey.', close: true },
        ],
      },
      rebeccaTinderOk: {
        mood: 'surprised',
        text: 'Moment. Ein kompetenter Mann? Auf Tinder? Ich brauch Beweise 👀 Kann er Fragen stellen? Antwortet er in ganzen Sätzen? Dann – vorsichtig – gelbe Flagge statt rot 🟨',
        options: [{ label: 'Wir beobachten das 😏', close: true }],
      },
      rebeccaTinderWeg: {
        mood: 'cheer',
        text: 'Ehrlich? Fair. Der Richtige findet dich auch beim Streamen, im Lehrerzimmer oder beim Döner um zwei Uhr nachts. Du musst nicht suchen, du bist der Main Event 💅',
        options: [{ label: 'Facts.', close: true }],
      },
      rebeccaTinderCreep: {
        mood: 'calm',
        text: 'Ugh. Erst: Screenshot sichern. Dann: melden & blocken. Und wenn du ihn exposed – Namen und Profilbild schwärzen, dann bist du rechtlich safe. Atzin-Regel 🔥',
        options: [{ label: 'Schon passiert 😤', close: true }],
      },
      rebeccaStreamZeit: {
        mood: 'calm',
        text: 'Dann eben kurz. Ein 45-Minuten-Stream zählt genauso. Niemand hat gesagt, dass ein Comeback vier Stunden dauern muss.',
        options: [{ label: 'Fair.', close: true }],
      },
      rebeccaStreamIdee: {
        mood: 'wink',
        text: 'Das Spiel, auf das du gerade sowieso Bock hast. Dein Chat will dich sehen, nicht das perfekte Konzept 😏',
        options: [{ label: 'Okay, überzeugt.', close: true }],
      },
      rebeccaStreamUebung: {
        mood: 'cheer',
        text: 'Aus der Übung heißt: Du konntest es schon mal. Der erste Stream ist ein Warm-up, kein Casting. Danach läuft’s wieder.',
        options: [{ label: 'Danke, Kora.', close: true }],
      },
    },
    menu: [
      { label: '💅 Hype mich mal', next: 'rebeccaHype' },
      { label: '🎙️ Warum streame ich gerade nicht?', next: 'rebeccaStream' },
      { label: '💔 Tinder-Update', next: 'rebeccaTinder' },
    ],
    lines: [
      { mood: 'wink', text: 'Laurin sagt, du hast die Gruppe im Griff. Ich glaub ihm ausnahmsweise 📝' },
      ...BADDIE_LINES,
      { mood: 'wink', text: 'Dein Chat vermisst dich. Ich hab nachgefragt. (Hab ich nicht, aber es stimmt bestimmt.) 🎙️' },
      { mood: 'calm', text: 'Ein Stream diese Woche. Mehr verlang ich gar nicht.' },
      { mood: 'starry', text: '„Ich bin wieder live“ – sag’s mal laut. Fühlt sich gut an, oder? 🔴' },
      { mood: 'cheer', text: 'Setup ready, Kaffee ready, du ready. Was fehlt noch? Genau: Go Live.' },
      { mood: 'wink', text: 'Atzin-Modus: an 🔥 Wer heute dumm kommt, kriegt’s live im Stream erklärt.' },
      { mood: 'calm', text: 'Frau Lehrerin, Hefte korrigiert? Oder streamen wir das Korrigieren einfach? 📚🔴' },
      { mood: 'surprised', text: 'Neues Match? Lass mich raten: „Hey“. Ohne Punkt. 🙄' },
      { mood: 'starry', text: 'Industrie-Design studiert, unterrichtet, streamt, verteidigt Frauenrechte. Und die Männer schreiben „wyd“. Unfassbar 💅' },
      { mood: 'cheer', text: 'Wieder einen Creep exposed? Der Feminismus dankt 🫡' },
      { mood: 'wink', text: 'Blaue Haare, große Klappe, noch größeres Herz. Ich sag nur Fakten 💙' },
    ],
    tasks: [
      { id: 'stream', cat: 'soziales', name: 'Gestreamt', icon: '🔴', note: 'jeder Stream zählt', limit: 1,
        variants: [
          { label: 'Kurz (bis 1 h)', points: 25 },
          { label: 'Lang (1 h+)', points: 40 },
        ] },
      { id: 'stream-prep', cat: 'struktur', name: 'Stream vorbereitet', icon: '🎛️', note: 'Overlay, Szenen, Ankündigung …', limit: 1,
        variants: [{ label: 'Vorbereitet', points: 15 }] },
      { id: 'stream-clip', cat: 'soziales', name: 'Clip gepostet', icon: '✂️', note: 'TikTok, Shorts, Insta', limit: 1,
        variants: [{ label: 'Gepostet', points: 15 }] },
      { id: 'rebecca-schule', cat: 'struktur', name: 'Schultag überlebt', icon: '🍎', note: 'Unterricht, Pausenaufsicht, alles', limit: 1,
        variants: [{ label: 'Überlebt', points: 10 }] },
      { id: 'korrigiert', cat: 'struktur', name: 'Korrigiert', icon: '🖍️', note: 'Arbeiten, Hefte, Tests', limit: 2,
        variants: [{ label: 'Korrigiert', points: 15, decay: 5, min: 5 }] },
      { id: 'rebecca-design', cat: 'leben', name: 'Was designt / skizziert', icon: '📐', note: 'Industrie-Design-Brain an', limit: 1,
        variants: [{ label: 'Gemacht', points: 15 }] },
    ],
    quests: [
      { id: 'rebecca-setup', cat: 'struktur', icon: '🖥️', title: 'Setup-Check', points: 35,
        text: 'Mach alles einmal an: Kamera, Mikro, Streaming-Software. Updates drauf, kurz testen. Mehr nicht.' },
      { id: 'rebecca-panels', cat: 'struktur', icon: '🎨', title: 'Kanal aufhübschen', points: 40, after: 2,
        text: 'Profilbild, Banner, Panels – mach deinen Kanal so, dass du ihn selbst gern teilen würdest.' },
      { id: 'rebecca-plan', cat: 'struktur', icon: '📅', title: 'Ein fester Stream-Tag', points: 30, after: 3,
        text: 'Such dir einen festen Tag pro Woche aus und schreib ihn in deine Bio. Einer reicht völlig.',
        input: { label: 'Dein fester Stream-Tag:', placeholder: 'z. B. Freitag, 20 Uhr', rows: 1 } },
      { id: 'rebecca-ankuendigung', cat: 'soziales', icon: '📣', title: 'Comeback ankündigen', points: 40, after: 4,
        text: 'Poste, dass du wieder streamst. Kurz und mit Selbstbewusstsein – kein „sorry, dass ich weg war“.' },
      { id: 'rebecca-zusammen', cat: 'soziales', icon: '🤝', title: 'Duo-Stream', points: 55, after: 10,
        text: 'Streame einmal mit jemand anderem zusammen – oder lad jemanden in deinen Call ein.' },
      { id: 'rebecca-highlight', cat: 'soziales', icon: '🎞️', title: 'Bester Moment', points: 45, after: 15,
        text: 'Schneid den besten Moment aus deinen letzten Streams zu einem Clip und poste ihn.' },
      { id: 'rebecca-selfcare', cat: 'leben', icon: '🛁', title: 'Off Day', points: 30, after: 20,
        text: 'Ein Abend komplett ohne Bildschirm-Arbeit. Gesichtsmaske, Badewanne, Serie – du weißt, wie das geht.' },
      { id: 'rebecca-redesign', cat: 'leben', icon: '📐', title: 'Redesign', points: 40, after: 5,
        text: 'Such dir ein Alltagsding, das schlecht designt ist (Duschkopf, Fernbedienung, Tinder …), und skizzier, wie du’s besser machen würdest.' },
      { id: 'rebecca-creeps', cat: 'soziales', icon: '🧾', title: 'Creep des Monats', points: 35, after: 7,
        text: 'Problematische Nachricht bekommen? Screenshot, melden, blocken – und wenn du exposed: Namen & Bild schwärzen. Atzin-Style, aber safe.' },
      { id: 'rebecca-stimme', cat: 'soziales', icon: '📢', title: 'Laut sein', points: 40, after: 12,
        text: 'Poste etwas zu einem Frauenrechte-Thema, das dir wichtig ist – oder mach einen Stream-Talk dazu.' },
      { id: 'rebecca-selfdate', cat: 'leben', icon: '🍷', title: 'Date mit dir selbst', points: 35, after: 16,
        text: 'Statt Tinder: Führ dich selbst aus. Gutes Essen, schönes Outfit, keine inkompetenten Männer 💅' },
      { id: 'rebecca-feierabend', cat: 'leben', icon: '🛋️', title: 'Korrekturfreier Sonntag', points: 30, after: 24,
        text: 'Ein ganzer Sonntag ohne Korrigieren und Unterrichtsvorbereitung. Lehrerin hat Feierabend.' },
    ],
    main: [
      {
        id: 'back-on-air',
        cat: 'soziales',
        icon: '🎙️',
        title: 'Back on Air',
        text: 'Wieder mit dem Streamen anfangen – Setup ready machen, reinkommen, dranbleiben.',
        note: 'Zahlen sind egal. Hauptsache, du bist wieder live. 🔴',
        steps: [
          { label: 'Setup läuft wieder (Kamera, Mikro, Software)', points: 50 },
          { label: 'Kanal aufgeräumt & Comeback angekündigt', points: 70 },
          { label: 'Erster Stream seit langem 🔴', points: 120 },
          { label: '4 Streams in einem Monat', points: 180 },
          { label: '10 Streams seit dem Comeback 👑', points: 380 },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- Maggie
  // Baddie-Kora · Goth-Girl, Make-up-Queen, Drachenlord- & Söder-Fan · Main Quest: Vape-Detox
  maggie: {
    avatar: 'maggie',
    tone: 'cute', // „ich mag’s, wenn Dinge lieb zu mir sind“ 👉👈
    interests: ['kreativ', 'kreativ.malen', 'musik', 'musik.singen', 'musik.gitarre', 'gaming', 'gaming.games', 'achtsam', 'achtsam.atmen'],
    intro: 'maggieIntro1',
    dialogs: {
      maggieIntro1: {
        mood: 'wink',
        text: 'Maggie. Okay, wow. Goth-Queen-Ausstrahlung bis hierher 🖤 Und dieser Lidstrich? Illegal gut. Ich bin Kora.',
        options: [
          { label: 'Danke, ich weiß 💅', next: 'maggieIntro2' },
          { label: 'Stopp, ich werd rot 🖤', next: 'maggieIntro2' },
        ],
      },
      maggieIntro2: {
        mood: 'calm',
        text: 'Hier läuft’s so: Du machst ein paar Dinge für dich, ich zähl mit und erinner dich dran, wie gut du bist. Kein Kindergarten, versprochen.',
        options: [{ label: 'Deal.', next: 'maggieIntro3' }],
      },
      maggieIntro3: {
        mood: 'starry',
        text: 'Ach, und ich weiß Bescheid, wer dein Idol ist … Meddl Loide! 🤘🐉',
        options: [{ label: 'Meddl on! 🤘', next: 'maggieIntro4' }],
      },
      maggieIntro4: {
        mood: 'calm',
        text: 'Und eine Sache noch, ganz ohne Urteil: die Vape. Wollen wir die zusammen loswerden? Ich hab dir einen sanften Vape-Detox als Main Quest gebaut 🚭',
        options: [
          { label: 'Okay … ja.', close: true },
          { label: 'Schauen wir mal 😅', close: true },
        ],
      },
      maggieKarli1: {
        mood: 'starry',
        text: 'Karli! Ich weiß nur zwei Dinge: Er trägt Caps und er ist ganz chill. Das ist alles. Hilf mir – was ist er für ein Typ? 👀',
        options: [
          { label: 'Der Ruhepol 🧘', set: (st) => { st.karliVibe = 'ruhe'; }, next: 'maggieKarli2' },
          { label: 'Lustig, ohne es zu merken 😂', set: (st) => { st.karliVibe = 'lustig'; }, next: 'maggieKarli2' },
          { label: 'Gamer / Zocker 🎮', set: (st) => { st.karliVibe = 'gamer'; }, next: 'maggieKarli2' },
          { label: 'Sag ich nicht 🤫', set: (st) => { st.karliVibe = 'geheim'; }, next: 'maggieKarli2' },
        ],
      },
      maggieKarli2: {
        mood: (st) => (st.karliVibe === 'geheim' ? 'wink' : 'love'),
        text: (st) => ({
          ruhe: 'Goth-Queen mit Feuer und ein chiller Ruhepol. Perfekte Balance – du bringst das Drama, er die Ruhe 🖤🧢',
          lustig: 'Die Besten sind die, die gar nicht merken, wie witzig sie sind. Karli hat Kora-Approval 😂🧢',
          gamer: 'Ein Zocker mit Cap. Klassiker. Fordere ihn mal raus – und mach ihn fertig 😈🎮',
          geheim: 'Mysteriös. Respektiere ich. Ich finde es trotzdem raus 🕵️‍♀️🧢',
        })[st.karliVibe] || 'Chill und mit Cap. Ich mag ihn jetzt schon 🧢',
        options: [
          { label: 'Er ist schon cool 🖤', close: true },
          { label: '🧢 Noch was zu Karli', next: 'maggieKarli3' },
        ],
      },
      maggieKarli3: {
        mood: 'wink',
        text: () => pickRandom([
          'Frage an Karli: Hat er ein Cap für jeden Wochentag? Ich muss das wissen 🧢📅',
          'Wenn Karli so chill ist – kann er dich beim Rauchfrei-Projekt runterbringen, wenn das Craving kommt? Ruhepol-Job 🚭',
          'Ich hab Karli noch nie gesehen, aber ich wette, er sieht mit schwarzem Cap besser aus. Nur so ein Gefühl 🖤🧢',
          'Nimm ihn mal mit ins Gym. Er chillt auf der Bank, du machst Hip Thrusts. Teamwork 🏋️‍♀️',
          'Bring ihn mal zur Gruppe mit. Laurin will ihn bestimmt auch kennenlernen. Henna sowieso 👀',
        ]),
        options: [
          { label: '🧢 Noch einer', next: 'maggieKarli3' },
          { label: 'Okay, okay 😅', close: true },
        ],
      },
      maggieSoeder: {
        mood: 'love',
        text: () => pickRandom(SOEDER_JOKES),
        options: [
          { label: '👑 Mehr Söder', next: 'maggieSoeder' },
          { label: 'Mein König 😍', close: true },
        ],
      },
      maggieDrache: {
        mood: 'wink',
        text: () => pickRandom(DRACHE_JOKES),
        options: [
          { label: '🐉 Noch einer', next: 'maggieDrache' },
          { label: 'Meddl on 🤘', close: true },
        ],
      },
      maggieRuhe: {
        mood: 'calm',
        text: () => pickRandom([
          'Kurz runterkommen? Gute Idee. Eine Minute atmen, ich zähl mit 🖤',
          'Alles zu laut gerade? Handy weg nach der Übung. Nur du und dein Atem 🌙',
          'Auch Goth-Queens brauchen mal Ruhe. Komm, eine Minute 🦇',
        ]),
        options: [
          { label: '🧘 Los geht’s', action: 'breathe' },
          { label: 'Später 🖤', close: true },
        ],
      },
      maggieTft: {
        mood: 'wink',
        text: () => pickRandom([
          'Gold ist nur eine Phase. Platin ist ein Lifestyle 💎',
          'TFT-Regel Nr. 1: Nicht jeden Comp forcen. Lies die Lobby, Queen 👀',
          'Zwei Comps richtig können schlägt zehn Comps halb können. Lern deine Lieblinge auswendig 📚',
          'Econ, Baby: Über 50 Gold sparen, Zinsen kassieren. Wer immer nur rerollt, bleibt hängen 💸',
          'Drei Niederlagen hintereinander? Pause. Tilt-Games kosten mehr LP als jeder schlechte Augment 🧊',
          'Nach jedem Game kurz fragen: Warum bin ich rausgeflogen? Das ist der ganze Trick 🧠',
          'Platz 4 ist kein Verlust, Platz 4 ist LP. Top 4 ist das Ziel, nicht nur der Sieg 🎯',
        ]),
        options: [
          { label: '🥇 Noch ein Tipp', next: 'maggieTft' },
          { label: 'Platin, ich komme 😤', close: true },
        ],
      },
      maggieDoof: {
        mood: 'love',
        text: () => pickRandom([
          'Hey. Komm mal her 🫂 Dein Kopf erzählt dir heute bestimmt wieder Quatsch – und auf die Psychose hörst du heute nicht, okay? Die hat keine Ahnung von dir. Ich schon 💛',
          'Schlechte Tage sind echt, aber sie sind nicht die Wahrheit über dich. Du bist lieb, witzig und stärker, als dein Kopf gerade zugibt 💛',
          'Nicht alles glauben, was die Gedanken heute flüstern. Die übertreiben. Du bist genau richtig, Maggie 🫶',
          'Heute musst du gar nichts schaffen. Wasser trinken, Katzenvideo, Decke. Das zählt schon 🐱💛',
        ]),
        options: [
          { label: '🧘 Kurz mit mir atmen', action: 'breathe' },
          { label: '🐱 Gib mir was Schönes', next: 'maggieKatze' },
          { label: 'Danke, Kora 🥹', next: 'maggieDoof2' },
        ],
      },
      maggieDoof2: {
        mood: 'love',
        text: 'Immer 💛 Und wenn’s richtig laut im Kopf wird: Schreib Karli oder jemandem, der dich lieb hat – oder ruf deine Ärztin an. Hilfe holen ist kein Drama, das ist schlau 🫶',
        options: [{ label: 'Mach ich 💛', close: true }],
      },
      maggieKatze: {
        mood: 'love',
        text: () => pickRandom([
          'Katzen schlafen 12 bis 16 Stunden am Tag. Das ist kein Faulsein, das ist Lifestyle. Nimm dir ein Beispiel 🐱💤',
          'Wenn eine Katze langsam blinzelt, heißt das „ich vertrau dir“. Ich blinzel dich jetzt ganz langsam an 😌🐱',
          'Katzen schnurren auch, um sich selbst zu beruhigen. Du darfst heute auch einfach schnurren 🐾',
          'Eine Gruppe Katzen heißt auf Englisch „a clowder“. Klingt wie ein Monster, ist aber nur flauschig 🐈🐈🐈',
          'Katzen haben 32 Muskeln in jedem Ohr. Die hören dich, auch wenn sie so tun, als ob nicht 🐱',
        ]),
        options: [
          { label: '🐱 Noch eine Katze', next: 'maggieKatze' },
          { label: 'Besser 🥹', close: true },
        ],
      },
      maggieHype: {
        mood: 'wink',
        text: () => pickRandom(BADDIE_HYPE),
        options: [
          { label: '💅 Nochmal', next: 'maggieHype' },
          { label: 'Ich weiß 😌', close: true },
        ],
      },
    },
    menu: [
      { label: '💅 Hype mich mal', next: 'maggieHype' },
      { label: '🐉 Meddl-Moment', next: 'maggieDrache' },
      { label: '👑 Erzähl mir was über König Söder', next: 'maggieSoeder' },
      { label: '🚨 Craving-SOS', next: 'cravingSos' },
      { label: '🧢 Erzähl mir von Karli', next: 'maggieKarli1' },
      { label: '💎 TFT-Tipp für Platin', next: 'maggieTft' },
      { label: '🧘 Kurz zur Ruhe kommen', next: 'maggieRuhe' },
      { label: '🌧️ Ich hab einen schlechten Tag', next: 'maggieDoof' },
      { label: '🐱 Erzähl mir was über Katzen', next: 'maggieKatze' },
    ],
    specials: [
      { id: 'maggie-2027', after: 0, mood: 'starry', button: 'Ich bin dabei 🖤',
        text: 'Maggie, ich hab gehört: 2027 wird dein Jahr. Rauchfrei durch das ganze Jahr – und öfter ins Gym, die Mitgliedschaft hast du ja schon 😏 Ich hab dir beides als Main Quest gebaut. Und falls mal was schiefgeht: Ich lass dich den Faden nicht verlieren 💛' },
      { id: 'maggie-stimme-gold', after: 0, mood: 'wink', button: 'Gold, ich komme 🥇',
        text: 'Psst, Maggie: Mir wurde was geflüstert 👀 Du willst an deiner Stimme arbeiten, mehr Gitarre spielen und ab und zu einfach mal runterkommen. Hab ich alles eingebaut. Und dann ist da noch dieses Silber in TFT … Das ist ab jetzt eine Main Quest. Wir holen Gold 🥇🖤' },
      { id: 'maggie-kennenlernen', after: 0, mood: 'love', button: '🥹 Danke, Kora',
        text: 'Maggie, ich kenn dich jetzt ein bisschen besser 🥹 Ab jetzt bin ich lieber lieb zu dir – versprochen 💛 Neu bei dir: Skincare, Abspülen und Yoga als tägliche Quests, deine Examen-Notizen als Main Quest, TFT geht jetzt Richtung Platin 💎 Und wenn ein Tag doof ist: Sag’s mir im Menü. Dann bin ich da 🫶' },
    ],
    lines: [
      { mood: 'calm', text: 'Henna und Laurin haben dich reingeholt. Beste Entscheidung, die die zwei je zusammen getroffen haben 🖤' },
      { mood: 'wink', text: 'Grüß Karli von mir. Sag ihm, seine Caps sind approved 🧢🖤' },
      { mood: 'love', text: 'Goth-Queen und der chillste Mann mit Cap. Das ist ein Duo, das funktioniert 🖤🧢' },
      { mood: 'cheer', if: (st) => detoxInfo(st, 'smoke')?.started, text: 'Weiß Karli, dass du rauchfrei bist? Dann darf er dich heute extra feiern 🚭💕' },
      ...BADDIE_LINES,
      ...DRACHE_JOKES.slice(0, 6).map((text, i) => ({ mood: ['cheer', 'wink', 'starry'][i % 3], text })),
      ...SOEDER_JOKES.slice(0, 4).map((text) => ({ mood: 'love', text })),
      ...VAPE_LINES,
      ...MAGGIE_SMOKE_LINES,
      { mood: 'starry', text: 'Make-up-Skills auf Profi-Level. Ehrlich, wer hat dir das beigebracht – Pinterest persönlich? 💄🖤' },
      { mood: 'wink', text: 'Schwarz ist keine Farbe, es ist ein Lifestyle 🖤' },
      { mood: 'wink', text: 'Platin in TFT? Ich hab dich da oben schon gesehen 💎' },
      { mood: 'love', text: 'Unterhaltsam, spontan und ein bisschen launisch. Also genau richtig 💛' },
      { mood: 'starry', text: 'Heute ein Paramore-Tag oder ein Taylor-Swift-Tag? Beides zählt als Stimmübung 🎤' },
      { mood: 'love', text: 'Halsey laut, Häkelnadel in der Hand, Katze auf dem Schoß. Das ist der perfekte Abend 🧶🐱' },
      { mood: 'wink', text: 'Sebastian Stan hat angerufen. Er meint, du sollst deine Quests machen 👀' },
      { mood: 'cheer', text: 'Shinzou wo sasageyo! Heute widmest du dein Herz … der Skincare 🫡🧴' },
      { mood: 'love', text: 'Wie bei Nana: Die besten Leute findet man manchmal ganz zufällig. Ich hab dich gefunden 💛' },
      { mood: 'starry', text: 'Once upon a December … war Maggie richtig fleißig. So geht die Geschichte doch, oder? ❄️👑' },
      { mood: 'love', text: 'Karli, die Süßmaus. Und du, die Süßmaus von Kora 🥹🧢' },
      { mood: 'wink', text: 'Abspülen ist doof, ich weiß. Aber morgen-Maggie wird dich dafür lieben 🍽️💛' },
      { mood: 'calm', text: 'Kein Platz im Kopf? Die Examen-Notizen sortieren wir Stück für Stück. Ein Thema am Tag reicht 📚' },
      { mood: 'love', text: 'Jedes Mal, wenn du was in den Spartopf legst, wird Zukunfts-Maggie reicher. Und glücklicher 💸' },
      { mood: 'cheer', text: 'Laurin vermisst dich bestimmt auch. Schreib ihm doch mal 💛' },
      { mood: 'starry', text: 'Fünf Minuten Einsingen am Tag. Klingt nach wenig, ist aber genau das, was Stimmen besser macht 🎤' },
      { mood: 'calm', text: 'Gitarre in die Hand, zehn Minuten, fertig. Die Finger gewöhnen sich, versprochen 🎸' },
      { mood: 'calm', text: 'Kurz mal nichts tun ist auch was. Eine Minute atmen zählt 🧘🖤' },
      { mood: 'wink', text: 'Maggie-Regel: Erst die Quests, dann die Ausreden. Meistens braucht man die Ausreden dann gar nicht mehr 😏' },
    ],
    quests: [
      { id: 'maggie-glow', cat: 'leben', icon: '✨', title: 'Glow-up-Abend', points: 30,
        text: 'Ein Abend nur für dich: Skincare, Lieblingsplaylist, Handy weg.' },
      { id: 'maggie-outfit', cat: 'leben', icon: '👠', title: 'Outfit für nichts', points: 25, after: 3,
        text: 'Zieh dein bestes Outfit an, obwohl du nirgendwo hingehst. Foto machen ist Pflicht.' },
      { id: 'maggie-girls', cat: 'soziales', icon: '🥂', title: 'Girls Night', points: 45, after: 7,
        text: 'Plan einen Abend mit deinen Leuten. Du bestimmst, wo es hingeht.' },
      { id: 'maggie-ziel', cat: 'struktur', icon: '🎯', title: 'Ein Ziel für dich', points: 35, after: 10,
        text: 'Schreib ein Ziel für die nächsten drei Monate auf. Nur für dich, nicht für Instagram.',
        input: { label: 'Dein Ziel für die nächsten drei Monate:', placeholder: 'Bleibt unter uns 🤫', rows: 2 } },
      { id: 'maggie-meddl', cat: 'leben', icon: '🤘', title: 'Meddl-Stunde', points: 25, after: 5,
        text: 'Eine Stunde Metal aufdrehen und laut mitsingen. Meddl on! 🐉' },
      { id: 'maggie-look', cat: 'leben', icon: '💄', title: 'Look of the Day', points: 30, after: 2,
        text: 'Mach einen Make-up-Look, den du noch nie ausprobiert hast – und halt ihn mit einem Foto fest.' },
      { id: 'maggie-pinsel', cat: 'struktur', icon: '🖌️', title: 'Pinsel-Pflege', points: 25, after: 4,
        text: 'Alle Pinsel und Schwämmchen waschen und abgelaufene Produkte aussortieren. Deine Haut sagt danke.' },
      { id: 'maggie-tutorial', cat: 'soziales', icon: '🎥', title: 'Make-up-Masterclass', points: 45, after: 9,
        text: 'Schmink jemand anderen oder dreh ein kurzes Tutorial zu deinem Signature-Look. Teil das Wissen, Queen.' },
      { id: 'maggie-goth', cat: 'soziales', icon: '🖤', title: 'Goth Night', points: 40, after: 14,
        text: 'Full Goth Look, dunkle Playlist, raus mit deinen Leuten. Die Nacht gehört dir 🦇' },
      { id: 'maggie-soeder', cat: 'soziales', icon: '👑', title: 'Ein Brief an den König', points: 30, after: 18,
        text: 'Schreib (oder entwirf) eine Fan-Nachricht an König Söder. Abschicken optional 😏',
        input: { label: 'Dein Brief an den König:', placeholder: 'Lieber Markus, …', rows: 3 } },
      { id: 'maggie-aufnahme', cat: 'leben', icon: '🎙️', title: 'Hör dich selbst', points: 30, after: 1,
        text: 'Nimm dich auf, wie du einen Song singst, den du liebst. Nur für dich. In ein paar Wochen nochmal – dann hörst du den Unterschied.' },
      { id: 'maggie-akkorde', cat: 'leben', icon: '🎼', title: 'Drei neue Akkorde', points: 35, after: 4,
        text: 'Lern drei Gitarren-Akkorde, die du noch nicht sicher kannst, bis der Wechsel ohne Hinschauen klappt.' },
      { id: 'maggie-song', cat: 'leben', icon: '🎶', title: 'Ein Song, ganz durch', points: 40, after: 6,
        text: 'Such dir einen Song aus und üb ihn, bis du ihn komplett durchsingen kannst – ohne Text vom Handy.',
        input: { label: 'Welcher Song?', placeholder: 'Titel & Band', rows: 1 } },
      { id: 'maggie-singen-gitarre', cat: 'leben', icon: '🎸', title: 'Singen + Gitarre', points: 50, after: 15,
        text: 'Begleite dich selbst: ein Song, den du gleichzeitig spielst und singst. Muss nicht perfekt sein – nur einmal durch.' },
      { id: 'maggie-tft-comp', cat: 'wissen', icon: '📚', title: 'Zwei Comps im Schlaf', points: 35, after: 2,
        text: 'Such dir zwei Comps aus dem aktuellen Meta aus (z. B. auf MetaTFT) und lern sie richtig: Items, Positionierung, wann rollen.',
        input: { label: 'Deine zwei Comps:', placeholder: 'z. B. …', rows: 1 } },
      { id: 'maggie-laurin', cat: 'soziales', icon: '🫂', title: 'Laurin-Zeit', points: 45, after: 1,
        text: 'Mach was mit Laurin aus. Egal was – Hauptsache, ihr seht euch mal wieder 💛' },
      { id: 'maggie-haekeln', cat: 'leben', icon: '🧶', title: 'Ein Häkelprojekt', points: 45, after: 3,
        text: 'Häkel ein kleines Ding fertig – Mütze, Tierchen, Untersetzer. Bonus: Verschenk es an Karli 🧢' },
      { id: 'maggie-filmabend', cat: 'leben', icon: '🎬', title: 'Comfort-Abend', points: 25, after: 5,
        text: 'Anastasia, Nana oder AOT. Decke, Snacks, Handy weg. Du hast es dir verdient 🍿' },
      { id: 'maggie-sparziel', cat: 'struktur', icon: '💸', title: 'Dein Sparziel', points: 30, after: 2,
        text: 'Leg ein Sparziel fest – wofür, wie viel und bis wann. Dann weißt du, wofür du die Moneten sammelst.',
        goal: { label: 'Wofür sparst du, und wie viel?', placeholder: 'z. B. 500 € für …', days: 60 } },
      { id: 'maggie-abos', cat: 'struktur', icon: '🧾', title: 'Abo-Check', points: 25, after: 6,
        text: 'Geh deine Abos und festen Ausgaben durch und kündige alles, was du nicht wirklich nutzt.' },
      { id: 'maggie-mealprep', cat: 'leben', icon: '🥗', title: 'Meal-Prep', points: 35, after: 4,
        text: 'Koch einmal für zwei, drei Tage vor. Spart Geld, und du greifst nicht so schnell zum Lieferdienst.' },
      { id: 'maggie-katzen', cat: 'leben', icon: '🐱', title: 'Katzen-Date', points: 30, after: 10,
        text: 'Geh in ein Katzencafé oder besuch jemanden mit Katze. Sofort bessere Laune, wissenschaftlich bewiesen 🐾' },
      { id: 'maggie-tft-review', cat: 'wissen', icon: '🧠', title: 'Game-Analyse', points: 30, after: 8,
        text: 'Schau dir nach einem schlechten Game an, warum du rausgeflogen bist. Ein Satz reicht.',
        input: { label: 'Warum bin ich rausgeflogen?', placeholder: 'z. B. zu spät gelevelt', rows: 2 } },
      ...SMOKE_QUESTS,
      ...GYM_QUESTS,
      ...VAPE_QUESTS,
    ],
    tasks: [
      { id: 'maggie-makeup', cat: 'leben', name: 'Make-up-Look kreiert', icon: '💄', note: 'ein Look, der sitzt', limit: 1,
        variants: [{ label: 'Gemacht', points: 10 }] },
      { id: 'maggie-stimme', cat: 'leben', name: 'Stimmübungen', icon: '🎤', note: '5–10 min einsingen', limit: 1,
        variants: [{ label: 'Eingesungen', points: 10 }] },
      { id: 'maggie-gitarre', cat: 'leben', name: 'Gitarre geübt', icon: '🎸', note: 'mind. 10 min', limit: 1,
        variants: [{ label: 'Geübt', points: 10 }] },
      { id: 'maggie-ruhe', cat: 'leben', name: 'Zur Ruhe gekommen', icon: '🧘', note: '5 min meditieren oder atmen', limit: 1,
        variants: [{ label: 'Gemacht', points: 10 }] },
      { id: 'maggie-skincare', cat: 'leben', name: 'Skincare gemacht', icon: '🧴', note: 'morgens oder abends', limit: 2,
        variants: [{ label: 'Gemacht', points: 10, decay: 5, min: 5 }] },
      { id: 'maggie-abwasch', cat: 'struktur', name: 'Abgespült', icon: '🍽️', note: 'Spüle leer = Kopf leer', limit: 1,
        variants: [{ label: 'Erledigt', points: 15 }] },
      { id: 'maggie-yoga', cat: 'sport', name: 'Yoga', icon: '🧘‍♀️', note: 'an Tagen ohne Gym', limit: 1,
        variants: [{ label: '10 min', points: 10 }, { label: '20+ min', points: 20 }] },
      { id: 'maggie-notizen', cat: 'wissen', name: 'Examen-Notizen', icon: '📚', note: 'ein Thema sortiert / zusammengefasst', limit: 2,
        variants: [{ label: 'Ein Thema', points: 20, decay: 5, min: 10 }] },
      { id: 'maggie-sparen', cat: 'struktur', name: 'Was gespart', icon: '💸', note: 'Geld zur Seite gelegt', limit: 1,
        variants: [{ label: 'Gespart', points: 10 }] },
      ...VAPE_TASKS,
    ],
    // Main Quests: Rauchfrei 2027 + Vape-Detox (detox.js) und Gym-Queen (gym.js) – eigene Karten. Dazu TFT-Platin + Examen:
    main: [
      {
        id: 'tft-gold', // ID bleibt (Fortschritt), Ziel ist jetzt Platin
        cat: 'wissen',
        icon: '💎',
        title: 'Ab nach Platin',
        text: 'Platin in TFT. Es wird Zeit – du spielst eh jeden Tag, jetzt zählt’s.',
        note: 'Top 4 ist das Ziel, nicht nur Platz 1. Nach 3 Niederlagen am Stück: Pause 🧊',
        steps: [
          { label: 'Rang angeschaut & zwei Comps ausgesucht 📊', points: 40 },
          { label: 'Gold II (oder besser)', points: 90 },
          { label: 'Gold I', points: 130 },
          { label: 'Platin IV erreicht 💎', points: 300 },
          { label: 'Platin zwei Wochen gehalten 👑', points: 180 },
        ],
      },
      {
        id: 'maggie-examen',
        cat: 'wissen',
        icon: '📚',
        title: 'Examen-Notizen',
        text: 'Alle Schulnotizen sortiert und zusammengefasst – damit du fürs Examen nur noch lernen musst, nicht mehr suchen.',
        note: 'Ein Thema am Tag reicht. Tägliche Quest „Examen-Notizen“ hilft 💛',
        steps: [
          { label: 'Alle Fächer & Themen aufgelistet 🗂️', points: 60 },
          { label: 'Ein Viertel zusammengefasst', points: 150 },
          { label: 'Die Hälfte geschafft', points: 200 },
          { label: 'Drei Viertel geschafft', points: 200 },
          { label: 'Alles fertig – bereit fürs Examen 🎓', points: 300 },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- Henna
  // Gerade noch in Amerika (wie Laurin vorher), kommt aus Berlin, kreativ – Mischung aus Laurin & Charly.
  henna: {
    avatar: 'henna',
    tone: 'normal',
    interests: ['kreativ', 'sport', 'achtsam', 'achtsam.selfcare'],
    intro: 'hennaIntro1',
    dialogs: {
      hennaIntro1: {
        mood: 'surprised',
        text: 'Henna! Moment, ich muss kurz rechnen … bei dir ist es gerade wie spät? Egal – hi aus Deutschland! 🇺🇸👋',
        options: [{ label: 'Hi Kora!', next: 'hennaIntro2' }],
      },
      hennaIntro2: {
        mood: 'wink',
        text: 'Ich hab gehört, du bist die Letzte, die noch drüben ist. Und dass da noch ein gewisses Auto rumsteht, das mal Laurin gehört hat 🚗',
        options: [{ label: 'Oh ja … das Auto.', next: 'hennaIntro3' }],
      },
      hennaIntro3: {
        mood: 'cheer',
        text: 'Dann machen wir das zur Main Quest: Laurins Auto verkaufen. Und für zwischendurch hab ich dir ein paar kreative Sachen hingelegt – nichts Wildes ✏️',
        options: [{ label: 'Klingt gut 🙌', next: 'hennaIntro4' }],
      },
      hennaIntro4: {
        mood: 'wink',
        text: 'Ach, und ich hab gehört: Kleiderschrank platzt, aber nichts zum Anziehen? Wir fixen deinen Chic-Girl-Style. Und sportlicher werden wir auch. Wallah 🤝',
        options: [{ label: 'Wallah, deal 😂', close: true }],
      },
      hennaStyle: {
        mood: 'question',
        text: 'Style-Krise? Erzähl. 👗',
        options: [
          { label: 'Zu viel Zeug, nichts zum Anziehen', next: 'hennaStyleZuviel' },
          { label: 'Ich weiß nicht, was mein Style ist', next: 'hennaStyleWer' },
          { label: 'Alles passt nicht mehr 🫠', next: 'hennaStylePasst' },
        ],
      },
      hennaStyleZuviel: {
        mood: 'calm',
        text: 'Klassiker. Regel: Was du drei Monate nicht getragen hast, kommt in eine Kiste. Kiste ab in den Keller – vermisst du nach vier Wochen nichts, darf es gehen.',
        options: [{ label: 'Okay, Kiste holen', close: true }],
      },
      hennaStyleWer: {
        mood: 'starry',
        text: 'Chic Girl in drei Worten: neutral, clean, sitzt perfekt. Creme, Schwarz, Beige, ein gutes Paar Schuhe, eine schöne Tasche. Weniger Teile, die alle zusammenpassen ✨',
        options: [{ label: 'Das will ich 😍', close: true }],
      },
      hennaStylePasst: {
        mood: 'love',
        text: 'Das ist ein Luxusproblem, Henna – du hast das geschafft! Gönn dir ein, zwei Basics, die richtig sitzen, und bau von da aus auf. Den Rest verkaufen oder spenden 💛',
        options: [{ label: 'Stimmt eigentlich 🥹', close: true }],
      },
      hennaLaurin: {
        mood: 'surprised',
        text: 'Henna, Ehrenfrage: Hast du Laurin heute angelogen? … Ach, was frag ich, du kannst das ja gar nicht 😂 Einmal versucht und nach drei Sekunden: „Okay okay, wallah, es war so …“',
        options: [{ label: 'Er sieht’s mir immer an 😭', close: true }],
      },
      hennaAuto: {
        mood: 'question',
        text: 'Wie steht’s ums Auto? 🚗',
        options: [
          { label: 'Noch nichts passiert', next: 'hennaAutoNix' },
          { label: 'Es gab Interessenten!', next: 'hennaAutoJa' },
          { label: 'Die Leute nerven …', next: 'hennaAutoNerv' },
        ],
      },
      hennaAutoNix: {
        mood: 'calm',
        text: 'Kein Stress. Heute nur ein Mini-Schritt: fünf gute Fotos bei Tageslicht. Der Rest kommt von allein.',
        options: [{ label: 'Okay, mach ich', close: true }],
      },
      hennaAutoJa: {
        mood: 'starry',
        text: 'Yes! Denk dran: öffentlicher Ort zum Treffen, Probefahrt nur mit Führerschein-Foto – und erst Geld, dann Title 💸',
        options: [{ label: 'Notiert!', close: true }],
      },
      hennaAutoNerv: {
        mood: 'wink',
        text: '„Is this still available?“ – und dann nie wieder antworten. Klassiker. Einfach ignorieren, der richtige Käufer kommt 😤',
        options: [{ label: 'Hoffentlich bald 😅', close: true }],
      },
    },
    menu: [
      { label: '🚗 Lass uns übers Auto reden', next: 'hennaAuto' },
      { label: '👗 Ich hab ’ne Style-Krise', next: 'hennaStyle' },
      { label: '🤥 Kann ich Laurin anlügen?', next: 'hennaLaurin' },
    ],
    lines: [
      { mood: 'starry', text: 'Maggie und du gegen den Rest der Welt – und gegen Laurin, wenn nötig 🖤' },
      { mood: 'wink', text: 'Berliner Schnauze trifft American Dream. Gefährliche Mischung 😏' },
      { mood: 'question', text: 'Kurzer Auto-Check: Hat sich schon jemand gemeldet? 🚗' },
      { mood: 'calm', text: 'Zehn Minuten skizzieren, egal was gerade vor dir steht. Der Stift freut sich ✏️' },
      { mood: 'cheer', text: 'Laurin hat das Auto dagelassen, du verkaufst es. Teamwork über Kontinente hinweg 🌍' },
      { mood: 'love', text: 'Vermisst du Berlin manchmal? Berlin vermisst dich bestimmt 🐻' },
      { mood: 'starry', text: 'Mach heute ein Foto von etwas, das es in Deutschland so nicht gibt 📸' },
      { mood: 'wink', text: 'Wallah, heute wird ein guter Tag. Kora schwört 🤞' },
      { mood: 'calm', text: 'Masken-Abend heute? Deine Haut hat’s verdient 🧖‍♀️' },
      { mood: 'cheer', text: 'Du hast so viel geschafft – jetzt bauen wir Kraft auf. Stark ist das neue Chic 💪✨' },
      { mood: 'surprised', text: 'Gerücht: In deinem Kleiderschrank lebt ein ganzes Volk. Und trotzdem „nichts zum Anziehen“ 👀👗' },
      { mood: 'wink', text: 'Laurin hat gefragt, ob du was verheimlichst. Ich hab gesagt: Henna? Die kann nicht mal lügen, wallah 😂' },
      { mood: 'starry', text: 'Chic-Girl-Checkliste: Haare sitzen, Skin glowt, Outfit clean. Du bist bereit ✨' },
    ],
    tasks: [
      { id: 'henna-kreativ', cat: 'leben', name: 'Kreativ gewesen', icon: '🎨', note: 'zeichnen, basteln, gestalten – 15+ min', limit: 2,
        variants: [{ label: 'Gemacht', points: 15, decay: 5, min: 10 }] },
      { id: 'henna-auto', cat: 'struktur', name: 'Was fürs Auto erledigt', icon: '🚗', note: 'Nachricht beantwortet, Fotos, Termin …', limit: 1,
        variants: [{ label: 'Erledigt', points: 15 }] },
      { id: 'henna-sport', cat: 'sport', name: 'Workout gemacht', icon: '💪', note: '20+ min – Kraft, Laufen, Pilates …', limit: 1,
        variants: [{ label: 'Gemacht', points: 20, decay: 5, min: 10 }] },
      { id: 'henna-skincare', cat: 'leben', name: 'Skincare / Maske', icon: '🧖‍♀️', note: 'die ganze Routine', limit: 1,
        variants: [{ label: 'Gemacht', points: 10 }] },
    ],
    quests: [
      { id: 'henna-skizze', cat: 'leben', icon: '✏️', title: 'Der Ausblick', points: 35,
        text: 'Zeichne, was du gerade aus deinem Fenster siehst. Grob reicht völlig.' },
      { id: 'henna-collage', cat: 'leben', icon: '🧾', title: 'US-Collage', points: 40, after: 3,
        text: 'Kleb aus Tickets, Kassenzetteln und Verpackungen eine kleine Collage über deine Zeit drüben.' },
      { id: 'henna-laurin', cat: 'soziales', icon: '📸', title: 'Grüße ans Auto', points: 25, after: 4,
        text: 'Schick Laurin ein Foto von seinem alten Auto. Er soll ruhig ein bisschen sentimental werden.' },
      { id: 'henna-postkarte', cat: 'soziales', icon: '💌', title: 'Postkarte nach Berlin', points: 45, after: 8,
        text: 'Gestalte eine Postkarte selbst und schick sie an jemanden in Berlin.' },
      { id: 'henna-fotowalk', cat: 'leben', icon: '🌆', title: 'Foto-Spaziergang', points: 40, after: 12,
        text: 'Geh eine Stunde raus und fotografier nur Dinge in einer Farbe.' },
      { id: 'henna-skizzenbuch', cat: 'leben', icon: '📓', title: 'Reise-Skizzenbuch', points: 50, after: 20,
        text: 'Fülle fünf Seiten mit Skizzen von Orten, die du drüben vermissen wirst.' },
      { id: 'henna-schrank', cat: 'struktur', icon: '👗', title: 'Kleiderschrank-Detox', points: 45, after: 1,
        text: 'Alles raus, alles anprobieren. Behalten, was sitzt und dir gefällt – der Rest wird verkauft oder gespendet.' },
      { id: 'henna-moodboard', cat: 'leben', icon: '📌', title: 'Chic-Girl-Moodboard', points: 30, after: 2,
        text: 'Sammle 20 Outfits, die du richtig feierst (Pinterest, Insta …). Was haben sie gemeinsam?',
        input: { label: 'Dein Style in drei Worten:', placeholder: 'z. B. clean, neutral, elegant', rows: 1 } },
      { id: 'henna-workout', cat: 'sport', icon: '🏋️‍♀️', title: 'Dein erstes richtiges Workout', points: 35, after: 3,
        text: 'Such dir ein 30-Minuten-Workout (YouTube, App oder Gym) und zieh es komplett durch.' },
      { id: 'henna-maske', cat: 'leben', icon: '🧖‍♀️', title: 'Spa-Abend', points: 30, after: 5,
        text: 'Maske, Skincare-Routine, Tee, Lieblingsserie. Ein Abend nur für deine Haut und dich.' },
      { id: 'henna-capsule', cat: 'struktur', icon: '🧥', title: 'Capsule Wardrobe', points: 50, after: 6,
        text: 'Such dir 10 Teile aus, die alle zusammenpassen, und mach daraus mindestens 5 Outfits. Fotos davon = dein Style-Katalog.' },
      { id: 'henna-ehrlich', cat: 'soziales', icon: '🤥', title: 'Lügen-Challenge', points: 25, after: 10,
        text: 'Versuch, Laurin eine harmlose Mini-Lüge zu erzählen und eine Minute durchzuhalten. (Spoiler: Du schaffst es nicht, wallah 😂)' },
    ],
    main: [
      {
        id: 'laurins-auto',
        cat: 'struktur',
        icon: '🚗',
        title: 'Laurins Auto verkaufen',
        text: 'Das Auto, das Laurin dagelassen hat, soll einen neuen Besitzer finden – und das Geld seinen Weg zurück.',
        note: 'Treffen nur an öffentlichen Orten · erst Geld, dann Title übergeben 💸',
        steps: [
          { label: 'Auto geputzt & gute Fotos gemacht', points: 50 },
          { label: 'Preis gecheckt & Inserat online', points: 80 },
          { label: 'Erste Besichtigung / Probefahrt', points: 90 },
          { label: 'Deal steht – Preis ausgehandelt 🤝', points: 150 },
          { label: 'VERKAUFT! Title übergeben, Geld da 🚗💸', points: 350 },
        ],
      },
      {
        id: 'henna-fit',
        cat: 'sport',
        icon: '💪',
        title: 'Sportlicher werden',
        text: 'Du hast schon so viel geschafft – jetzt geht’s um Kraft, Ausdauer und ein gutes Körpergefühl.',
        note: 'Nicht um die Waage, sondern darum, was dein Körper kann 💛',
        steps: [
          { label: 'Erstes richtiges Workout durchgezogen', points: 30 },
          { label: 'Zwei Workouts in einer Woche', points: 50 },
          { label: 'Vier Wochen lang zweimal pro Woche Sport', points: 100 },
          { label: 'Etwas geschafft, das vorher nicht ging (5 km, 10 Liegestütze …) 🏅', points: 150 },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- Luna
  // Will ihre Bildschirmzeit reduzieren. Kora fragt erst, wie hoch sie ist (state.screen),
  // und rechnet daraus die Etappen der Main Quest aus (siehe SCREEN_* oben).
  luna: {
    avatar: 'luna',
    tone: 'tiktok', // jung, bisschen TikTok-Baddie 💅
    interests: ['achtsam'],
    intro: 'lunaIntro1',
    dialogs: {
      lunaIntro1: {
        mood: 'starry',
        text: 'Okay wait – Luna? Wie der Mond? 🌙 Der Name ist straight up iconic. Ich bin Kora, deine neue Lieblings-App. Die einzige, die gut für dich ist 💅',
        options: [{ label: 'Hiii Kora 🌙', next: 'lunaIntro2' }],
      },
      lunaIntro2: {
        mood: 'question',
        text: 'Mir wurde geflüstert, wir machen einen kleinen Handy-Entzug 📵 Keine Sorge, nicht cold turkey – eher Soft-Detox. Aber erst mal: Wo starten wir?',
        options: [{ label: 'Okay, frag', next: 'lunaScreen1' }],
      },
      lunaScreen1: {
        mood: 'question',
        text: 'Schau mal kurz nach: Einstellungen → Bildschirmzeit. Wie viel ist es im Schnitt pro Tag? Sei ehrlich, ich judge nicht. Okay, nur ein bisschen 😌',
        options: [
          ...SCREEN_CHOICES.map((c) => ({ label: c.label, set: (s) => { s.screen = { ...(s.screen || {}), start: c.h, day: new Date().toLocaleDateString('sv') }; }, next: 'lunaScreen2' })),
          { label: 'Muss erst nachschauen 👀', next: 'lunaScreenLater' },
        ],
      },
      lunaScreenLater: {
        mood: 'wink',
        text: 'Kein Stress! Tipp mich an und wähl „📱 Mein Handy-Entzug“, wenn du’s weißt. Bis dahin: Quests slayen 🌙',
        options: [{ label: 'Mach ich', close: true }],
      },
      lunaScreen2: {
        mood: 'question',
        text: 'Und welche App ist der Main Villain? 👀',
        options: [
          ...SCREEN_APPS.map((a) => ({ label: a, set: (s) => { s.screen = { ...(s.screen || {}), app: a }; }, next: 'lunaScreenPlan' })),
          { label: 'Bunt gemischt', set: (s) => { s.screen = { ...(s.screen || {}), app: '' }; }, next: 'lunaScreenPlan' },
        ],
      },
      lunaScreenPlan: {
        mood: 'starry',
        text: (s) => {
          const p = screenPlan(s);
          if (!p) return 'Hmm, da hat was nicht geklappt. Versuch’s nochmal über „📵 Mein Handy-Entzug“.';
          return `Okay, Entzugsplan steht 📵 Du startest bei ${fmtH(p.start)} am Tag. Wir gehen ganz chillig runter: erst ${fmtH(p.a)}, dann ${fmtH(p.b)}, am Ende ${fmtH(p.goal)} 🎯 Nicht brutal, versprochen – aber ${fmtH(p.start - p.goal)} mehr Zeit für dich, jeden Tag.${s.screen?.app ? ` Und ${s.screen.app}? Bekommt ein App-Limit. Sorry not sorry 😏` : ''}`;
        },
        options: [{ label: 'Okay, we ball 💪', next: 'lunaScreenIdeas' }],
      },
      lunaScreenIdeas: {
        mood: 'wink',
        text: 'Ich hab dir Ideen in die Quests gelegt: App-Limit, Handy schläft draußen, Graustufen-Modus … Pick, was zu dir passt. Kleine Schritte sind auch Schritte 🌙',
        options: [{ label: 'Danke, Kora 🫶', close: true }],
      },
      lunaHype: {
        mood: 'wink',
        text: () => pickRandom(TIKTOK_HYPE),
        options: [
          { label: '💅 Mehr davon', next: 'lunaHype' },
          { label: 'Okay, genug Ego-Boost', close: true },
        ],
      },
      lunaScreenMenu: {
        mood: 'calm',
        text: (s) => {
          const p = screenPlan(s);
          if (!p) return 'Wir haben noch keinen Startwert. Wollen wir den jetzt festlegen?';
          return `Dein Handy-Entzug 📵 Start: ${fmtH(p.start)} am Tag. Aktuelle Etappe: unter ${fmtH(screenNext(s))}. Endziel: ${fmtH(p.goal)} 🎯 Du packst das.`;
        },
        options: (s) =>
          s.screen?.start
            ? [{ label: '🔄 Startwert neu festlegen', next: 'lunaScreen1' }, { label: 'Passt so', close: true }]
            : [{ label: 'Ja, los', next: 'lunaScreen1' }, { label: 'Später', close: true }],
      },
    },
    menu: [
      { label: '📵 Mein Handy-Entzug', next: 'lunaScreenMenu' },
      { label: '💅 Hype mich mal', next: 'lunaHype' },
    ],
    lines: [
      { mood: 'starry', text: 'Die Jüngste in der Gruppe – und trotzdem die mit dem meisten Drive 😏' },
      { mood: 'wink', text: 'Hey bestie 🌙 Kurzer Vibe-Check: Wie viel Bildschirmzeit heute? Ehrlich sein 👀' },
      { mood: 'starry', text: 'Mondphase heute: main character 🌕✨' },
      { mood: 'wink', text: 'Ich bin die einzige App, bei der du bleiben darfst. Kurz. Dann ab, leben 😏' },
      { mood: 'calm', text: 'Handy in einen anderen Raum legen? Ich warte hier. Lowkey stolz auf dich 🫶' },
      { mood: 'cheer', text: 'Jede Stunde weniger Scrollen = eine Stunde mehr Luna. Slay 💅' },
      { mood: 'starry', text: 'Auch der Mond leuchtet nicht jeden Tag voll. Ein bisschen reicht auch ✨' },
      { mood: 'question', text: 'Hausaufgaben schon? Ich frag nur. Ganz random. 👀📚' },
      { mood: 'wink', text: 'Der Algorithmus vermisst dich. Lass ihn. 😮‍💨' },
    ],
    tasks: [
      { id: 'luna-unterziel', cat: 'leben', name: 'Bildschirmzeit von gestern', icon: '📉', note: 'unter dem Etappen-Ziel = volle Punkte', daily: true,
        variants: [{ label: 'Eintragen', points: 15,
          count: {
            label: 'Wie viel Bildschirmzeit hattest du gestern? (Einstellungen → Bildschirmzeit)', unit: 'Std.', max: 24, step: 0.5, record: false,
            // unter dem aktuellen Etappen-Ziel: 20 P · drüber: 5 P fürs ehrliche Eintragen
            points: (h, s) => (!screenPlan(s) ? 10 : h < screenNext(s) ? 15 : 5),
            note: (h, s) => (!screenPlan(s) ? '' : h < screenNext(s) ? `✓ unter ${fmtH(screenNext(s))}` : `Ziel: unter ${fmtH(screenNext(s))}`),
            save: (h, s) => {
              const d = new Date();
              d.setDate(d.getDate() - 1);
              s.screenLog = { ...(s.screenLog || {}), [d.toLocaleDateString('sv')]: h };
            },
          } }] },
      { id: 'luna-offline', cat: 'leben', name: 'Handyfreie Stunde', icon: '📵', note: 'Handy weg, was anderes machen', limit: 2,
        variants: [{ label: 'Geschafft', points: 15, decay: 5, min: 10 }] },
      ...SCHOOL_TASKS,
    ],
    quests: [
      { id: 'luna-limit', cat: 'struktur', icon: '⏳', title: 'App-Limit', points: 30,
        text: 'Richte für deinen größten Zeitfresser ein App-Limit ein (Einstellungen → Bildschirmzeit → App-Limits).' },
      { id: 'luna-homescreen', cat: 'struktur', icon: '📲', title: 'Weg vom Homescreen', points: 25, after: 1,
        text: 'Schieb die Zeitfresser-Apps in einen Ordner auf die letzte Seite. Was man nicht sieht, öffnet man seltener.' },
      { id: 'luna-pushes', cat: 'struktur', icon: '🔕', title: 'Benachrichtigungen ausmisten', points: 30, after: 2,
        text: 'Schalte alle Mitteilungen aus, die nicht von echten Menschen kommen. Likes und „Das könnte dir gefallen“ zählen nicht.' },
      { id: 'luna-schlafzimmer', cat: 'leben', icon: '🛏️', title: 'Handy schläft draußen', points: 40, after: 3,
        text: 'Lass das Handy eine Nacht außerhalb vom Schlafzimmer laden. Wecker gibt’s auch analog ⏰' },
      { id: 'luna-graustufen', cat: 'leben', icon: '🩶', title: 'Graustufen-Tag', points: 35, after: 5,
        text: 'Stell einen Tag lang den Bildschirm auf Graustufen (Bedienungshilfen → Anzeige → Farbfilter). Plötzlich ist alles viel weniger spannend.' },
      { id: 'luna-morgen', cat: 'leben', icon: '🌅', title: 'Handyfreier Morgen', points: 40, after: 7,
        text: 'Die erste Stunde nach dem Aufwachen kein Handy. Erst Kaffee, Licht, Gedanken – dann die Welt.' },
      { id: 'luna-hobby', cat: 'leben', icon: '📖', title: 'Was mit der Zeit anfangen', points: 45, after: 10,
        text: 'Such dir eine Offline-Sache für die gewonnene Zeit: Buch, Zeichnen, Spaziergang, Instrument. Und mach sie einmal richtig.',
        input: { label: 'Was hast du gemacht?', placeholder: 'z. B. ein Kapitel gelesen', rows: 1 } },
      { id: 'luna-mond', cat: 'leben', icon: '🌕', title: 'Vollmond-Spaziergang', points: 35, after: 12,
        text: 'Geh bei Vollmond (oder einfach abends) eine Runde raus und schau mal hoch – ohne Foto davon zu machen 🌙' },
      { id: 'luna-nachmittag', cat: 'leben', icon: '🌳', title: 'Ein handyfreier Nachmittag', points: 50, after: 18,
        text: 'Einen ganzen Nachmittag offline. Handy aus oder zu Hause lassen. Du wirst überrascht sein, wie lang ein Nachmittag ist.' },
      ...SCHOOL_QUESTS,
    ],
    main: (s) => {
      const p = screenPlan(s);
      return [
        {
          id: 'screen',
          cat: 'leben',
          icon: '📱',
          title: 'Handy-Entzug 📵',
          text: p
            ? `Soft-Detox: von ${fmtH(p.start)} ganz entspannt runter auf ${fmtH(p.goal)} am Tag. Kein cold turkey.`
            : 'Erst mal ehrlich hinschauen: Tipp Kora an → „📵 Mein Handy-Entzug“ und sag ihr deinen Startwert. Dann rechnet sie dir die Etappen aus.',
          note: 'Gezählt wird der Tagesschnitt aus Einstellungen → Bildschirmzeit. Ein Ausrutscher-Tag ist okay – der Wochenschnitt zählt.',
          steps: [
            { label: p ? `Ehrlich hingeschaut: ${fmtH(p.start)} am Tag 📊` : 'Bildschirmzeit nachgeschaut & Kora verraten 📊', points: 25 },
            { label: p ? `Eine Woche im Schnitt unter ${fmtH(p.a)}` : 'Eine Woche unter Etappe 1', points: 60 },
            { label: p ? `Eine Woche im Schnitt unter ${fmtH(p.b)}` : 'Eine Woche unter Etappe 2', points: 80 },
            { label: p ? `Eine Woche unter ${fmtH(p.goal)} 🎯` : 'Eine Woche unter dem Ziel 🎯', points: 110 },
            { label: p ? `Entzug geschafft: ein Monat unter ${fmtH(p.goal)} 🌙` : 'Entzug geschafft: ein Monat unter dem Ziel 🌙', points: 175 },
          ],
        },
      ];
    },
  },

  // ---------------------------------------------------------------- Elli
  // Offen, kreativ, empathisch · gerade in Florida · Kora: Mischung aus chill und fresh/selbstbewusst
  // Malen, Basteln, Volleyball, Lesen, ab und zu Zelda · hört twenty-one pilots, Lorde, Kraftklub
  // Main Quest: besser im Eishockey · will mehr Sport, Selbstliebe, Zeit zum Ausruhen, Handy weg vorm Schlafen
  // Darf aufgezogen werden (Crush, Faulsein) – sagt sie „es reicht“, ist Schluss (Menü: Aufziehen an/aus)
  elli: {
    avatar: 'elli',
    tone: 'baddie',
    interests: ['kreativ', 'kreativ.malen', 'kreativ.basteln', 'musik', 'musik.hoeren', 'sport', 'sport.ballsport', 'lesen', 'lesen.buecher', 'gaming', 'gaming.games', 'natur', 'natur.spazieren', 'achtsam', 'achtsam.journal', 'achtsam.selfcare', 'achtsam.offline'],
    extrasOn: ['handyfrei', 'spazieren'],
    intro: 'elliIntro1',
    dialogs: {
      elliIntro1: {
        mood: 'wink',
        text: 'Elli. Hi. Ich bin Kora 👋 Offen, kreativ, empathisch – hab ich gehört. Klingt nach jemandem, mit dem ich gut klarkomme 😌',
        options: [
          { label: 'Stimmt 😌', next: 'elliIntro2' },
          { label: 'Wer erzählt hier über mich?!', next: 'elliIntro2' },
        ],
      },
      elliIntro2: {
        mood: 'calm',
        text: 'Hier läuft’s chill: Du machst Sachen für dich, ich zähl mit. Und ich darf dich ein bisschen aufziehen – Crush, Faulsein, das volle Programm. Sagst du „es reicht“, ist Ruhe. Versprochen 🤝',
        options: [{ label: 'Deal 🤝', next: 'elliIntro3' }],
      },
      elliIntro3: {
        mood: 'starry',
        text: 'Dein großes Ding gerade: besser im Eishockey werden 🏒 Dafür gibt’s eine Main Quest. Das Kreative bleibt natürlich auch dein Ding – und Grüße nach Florida 🌴',
        // Wer diese Begrüßung sieht, braucht die „Ich kenn dich jetzt besser“-Nachricht nicht mehr
        options: [{ label: 'Los geht’s!', set: (st) => { if (!st.seenSpecials.includes('elli-kennenlernen')) st.seenSpecials.push('elli-kennenlernen'); }, close: true }],
      },
      elliHockey: {
        mood: () => pickRandom(['starry', 'wink', 'cheer']),
        text: () => pickRandom(ELLI_HOCKEY),
        options: [
          { label: '🏒 Noch ein Tipp', next: 'elliHockey' },
          { label: 'Merk ich mir 😌', close: true },
        ],
      },
      elliDoof: {
        mood: 'calm',
        text: () => pickRandom([
          'Hey. Kurze Frage, ganz ehrlich: Wirst du darüber in 10 Jahren noch nachdenken? 🤍',
          'Okay, schlechter Tag. Passiert. Geh kurz spazieren – Luft, Schritte, Kopf sortiert sich von allein 🚶‍♀️',
          'Heute muss nichts mehr glänzen. Morgen ist ein neuer Tag – und der zählt komplett neu 🌅',
          'Du musst den Tag nicht retten. Du musst ihn nur rumkriegen. Und das schaffst du locker 🤍',
        ]),
        options: [
          { label: '🚶‍♀️ Okay, ich geh kurz raus', next: 'elliDoof2' },
          { label: '🧘 Kurz mit mir atmen', action: 'breathe' },
          { label: '😌 Was macht meinen Tag besser?', next: 'elliBesser' },
        ],
      },
      elliDoof2: {
        mood: 'love',
        text: 'Gute Entscheidung. Und wenn du zurück bist: Schreib jemandem, den du magst – Charly freut sich immer 💜 Morgen ist ein neuer Tag.',
        options: [{ label: 'Danke, Kora 🤍', close: true }],
      },
      elliBesser: {
        mood: () => pickRandom(['calm', 'love', 'wink']),
        text: () => pickRandom([
          'Kurz nappen. Zwanzig Minuten, Wecker an, Welt aus. Danach bist du ein neuer Mensch 😴',
          'Raus und spazieren. Keine Strecke, kein Ziel, einfach gehen 🚶‍♀️🌴',
          'Schreib oder ruf jemanden an, mit dem Reden leicht ist. Charly? Jemand von zuhause? 📞',
          'Eine kleine produktive Sache erledigen. Nur eine. Das Gefühl danach ist unbezahlbar ✅',
        ]),
        options: [
          { label: '😌 Noch eine Idee', next: 'elliBesser' },
          { label: 'Mach ich', close: true },
        ],
      },
      elliSelbst: {
        mood: () => pickRandom(['love', 'calm', 'wink']),
        text: () => pickRandom(ELLI_SELF),
        options: [
          { label: '🤍 Noch einer', next: 'elliSelbst' },
          { label: 'Okay, ich glaub’s dir 😌', close: true },
        ],
      },
      elliTease: {
        mood: (st) => (st.elliNoTease ? 'wink' : 'calm'),
        text: (st) =>
          st.elliNoTease
            ? 'Gerade halte ich mich zurück – keine Sprüche über Crush und Faulsein. Soll ich wieder frech sein dürfen? 😏'
            : 'Ich zieh dich gerade ab und zu auf – Crush, Faulsein und so. Wenn’s reicht, sag’s einfach. Dann ist Schluss, ohne Diskussion 🤝',
        options: (st) =>
          st.elliNoTease
            ? [
                { label: '😏 Ja, du darfst wieder', set: (x) => { x.elliNoTease = false; }, next: 'elliTeaseOn' },
                { label: 'Lieber nicht', close: true },
              ]
            : [
                { label: '🙅 Es reicht', set: (x) => { x.elliNoTease = true; }, next: 'elliTeaseOff' },
                { label: 'Passt so 😌', close: true },
              ],
      },
      elliTeaseOff: {
        mood: 'calm',
        text: 'Angekommen. Keine Sprüche mehr 🤝 Wenn du sie irgendwann zurückwillst: Menü, „Aufziehen an/aus“.',
        options: [{ label: 'Danke 🤍', close: true }],
      },
      elliTeaseOn: {
        mood: 'wink',
        text: 'Oh, ich hab’s vermisst 😏 Also: Gibt’s ein Crush-Update?',
        options: [
          { label: 'Kein Kommentar 🙈', close: true },
          { label: 'Vielleicht … 👀', close: true },
        ],
      },
      elliElement: {
        mood: 'starry',
        text: 'Wenn du bändigen könntest – welches Element wärst du? 🌊🪨🔥🌪️',
        options: [
          { label: '🌊 Wasser', set: (st) => { st.elliElement = 'Wasser'; }, next: 'elliElement2' },
          { label: '🪨 Erde', set: (st) => { st.elliElement = 'Erde'; }, next: 'elliElement2' },
          { label: '🔥 Feuer', set: (st) => { st.elliElement = 'Feuer'; }, next: 'elliElement2' },
          { label: '🌪️ Luft', set: (st) => { st.elliElement = 'Luft'; }, next: 'elliElement2' },
        ],
      },
      elliElement2: {
        mood: 'wink',
        text: (st) =>
          ({
            Wasser: 'Wasser. Passt: anpassungsfähig, empathisch – und wenn’s drauf ankommt, eiskalt. Perfekt fürs Eishockey 🧊',
            Erde: 'Erde. Bodenständig, stabil, lässt sich nicht umschubsen. Auf dem Eis ein Albtraum für jeden Gegner 🪨',
            Feuer: 'Feuer. Okay, du hast mehr Energie, als du zugibst. Gut zu wissen 🔥',
            Luft: 'Luft. Frei, kreativ, ein bisschen verpeilt – im besten Sinne. Klingt nach dir 🌪️',
          })[st.elliElement] || 'Spannend 👀',
        options: [{ label: 'Genau so 😌', close: true }],
      },
      elliHype: {
        mood: 'wink',
        text: () => pickRandom(BADDIE_HYPE),
        options: [
          { label: '💅 Nochmal', next: 'elliHype' },
          { label: 'Okay okay 😌', close: true },
        ],
      },
    },
    menu: [
      { label: '🏒 Eishockey-Tipp', next: 'elliHockey' },
      { label: '🌧️ Ich hab einen schlechten Tag', next: 'elliDoof' },
      { label: '😌 Was macht meinen Tag besser?', next: 'elliBesser' },
      { label: '🤍 Sag mir was Nettes über mich', next: 'elliSelbst' },
      { label: '🌊 Welches Element bin ich?', next: 'elliElement' },
      { label: '💅 Hype mich mal', next: 'elliHype' },
      { label: '🤐 Aufziehen an/aus', next: 'elliTease' },
    ],
    specials: [
      { id: 'elli-kennenlernen', after: 0, mood: 'wink', button: 'Nice 😌',
        text: 'Elli, ich kenn dich jetzt ein bisschen besser 😌 Das mit K-Pop hab ich wohl falsch verstanden – twenty-one pilots, Lorde und Kraftklub also. Notiert 🎧 Neu bei dir: Eishockey als Main Quest 🏒, Volleyball, Off-Ice-Training, bewusst ausruhen, Handy weg vorm Schlafen und ein Selbstliebe-Moment am Tag. Ich zieh dich ab und zu auf – sagst du „es reicht“, ist Schluss. Steht im Menü 🤝' },
    ],
    lines: [
      { mood: 'starry', text: 'Grüße nach Florida! Was hast du heute Kreatives gemacht? 🌴🎨' },
      { mood: 'calm', text: 'Zehn Minuten malen oder basteln reichen. Hauptsache, die Kette reißt nicht 🖌️' },
      { mood: 'cheer', text: 'Knie beugen, Kopf hoch, nicht auf den Puck starren. Gilt auf dem Eis und im Leben 🏒' },
      { mood: 'wink', text: 'Quokkas auf Schlittschuhen wären ein Desaster. Deshalb fährst du für uns beide ⛸️' },
      { mood: 'wink', text: 'Volleyball heute? Meine Arme sind zu kurz, ich feuer dich nur an 🏐' },
      { mood: 'starry', text: 'twenty-one pilots, Lorde, Kraftklub. Das ist kein Musikgeschmack, das ist eine Persönlichkeit 🎧' },
      { mood: 'wink', text: 'Kraftklub hören in Florida ist der deutscheste Move überhaupt. Respekt 🇩🇪🎧' },
      { mood: 'cheer', text: 'Wenn du heute alles abhakst, sag ich „Noice“. Und danach „Toit“ 🕵️' },
      { mood: 'wink', text: 'Klein, flauschig, Schwäche für Chaos – bin ich eigentlich ein Minion? 🍌' },
      { mood: 'starry', text: 'Wasser, Erde, Feuer, Luft – und Elli. Ich zähl dich einfach mit 🌊🔥' },
      { mood: 'calm', text: 'Ein Zelda-Schrein als Pause ist voll okay. Danach Konsole aus, Held:in 🗡️' },
      { mood: 'wink', text: 'Ich wär auch gerne blau 💙 … du weißt Bescheid 😌' },
      { mood: 'calm', text: 'Ausruhen ist kein Faulsein. Recovery ist Training – nur für den Kopf 😴' },
      { mood: 'calm', text: 'Kurz nappen hilft. Ich halt solange Wache 😴🌿' },
      { mood: 'love', text: 'Offen, kreativ, empathisch – vergiss nicht, die Empathie auch mal an dich selbst zu verteilen 🤍' },
      { mood: 'calm', text: 'Wirst du darüber in 10 Jahren noch nachdenken? Nein? Dann weiter 😌' },
      { mood: 'cheer', text: 'Führerschein und Job – zwei Bosse, ein Plan. Ein Schritt nach dem anderen 🚗💼' },
      { mood: 'love', text: 'Charly hat bestimmt schon wieder an dich gedacht. Schreib ihr doch mal 💜' },
      { mood: 'calm', if: (st) => new Date().getHours() >= 17 && !(st.journal || []).some((j) => j.day === new Date().toLocaleDateString('sv')), text: 'Journal-Zeit. Drei Sätze reichen – ich hab dir sogar Fragen hingelegt 📓😌' },
      { mood: 'calm', if: () => new Date().getHours() >= 21, text: 'Es wird spät. Handy weg, Kopf aus – ich bin morgen auch noch da 📵🌙' },
      { mood: 'wink', if: (st) => !st.elliNoTease, text: 'Und? Crush-Update? Ich frag ja nur 👀' },
      { mood: 'wink', if: (st) => !st.elliNoTease, text: 'Faulmodus heute wieder an? Ich sag nichts. Ich guck nur 😏' },
      { mood: 'wink', if: (st) => !st.elliNoTease, text: 'Wenn Faulsein ein Sport wäre, hättest du die Main Quest schon durch 😌 … Spaß. Halbwegs.' },
      { mood: 'wink', if: (st) => !st.elliNoTease, text: 'Hat der Crush heute schon geschrieben oder müssen wir reden? 👀' },
      ...BADDIE_LINES.slice(0, 3),
    ],
    tasks: [
      { id: 'elli-hockey', cat: 'sport', name: 'Eishockey', icon: '🏒', limit: 1,
        variants: [
          { label: 'Training', points: 30 },
          { label: 'Spiel', points: 40 },
        ] },
      { id: 'elli-office', cat: 'sport', name: 'Off-Ice-Training', icon: '🧊', note: 'Stickhandling, Balance, Beine – 15+ min', limit: 1,
        variants: [{ label: 'Gemacht', points: 12 }] },
      { id: 'elli-volleyball', cat: 'sport', name: 'Volleyball', icon: '🏐', limit: 1,
        variants: [
          { label: 'Training', points: 30 },
          { label: 'Spiel / Turnier', points: 40 },
        ] },
      { id: 'elli-kreativ', cat: 'leben', name: 'Kreativ gewesen', icon: '🎨', note: 'malen, basteln, zeichnen – 10+ min', limit: 2,
        variants: [{ label: 'Gemacht', points: 15, decay: 5, min: 10 }] },
      { id: 'elli-ausruhen', cat: 'leben', name: 'Bewusst ausgeruht', icon: '😴', note: 'Nap, Couch, nichts müssen – ohne schlechtes Gewissen', daily: true,
        variants: [{ label: 'Recovery ✓', points: 8 }] },
      { id: 'elli-selbstliebe', cat: 'leben', name: 'Selbstliebe-Moment', icon: '🤍', note: 'eine Sache, die du heute an dir magst', daily: true,
        variants: [{ label: 'Gefunden', points: 8 }] },
      { id: 'elli-song', cat: 'leben', name: 'Neuen Song entdeckt', icon: '🎧', note: 'oder einen alten neu verliebt', limit: 1,
        variants: [{ label: 'Entdeckt', points: 5 }] },
    ],
    main: [
      {
        id: 'elli-eishockey',
        cat: 'sport',
        icon: '🏒',
        title: 'Besser im Eishockey',
        text: 'Du willst auf dem Eis besser werden – also machen wir das sichtbar. Ein Fokus nach dem anderen, bis man’s im Spiel sieht.',
        note: 'Such dir eine Sache aus, die besser werden soll (Rückwärtsfahren, Stoppen, Schuss, Passen …) und bleib dran, bis sie sitzt.',
        steps: [
          { label: 'Dein Fokus steht: eine Sache, die besser werden soll', points: 30 },
          { label: '10 Trainings mitgemacht', points: 60 },
          { label: '5 Extra-Sessions für deinen Fokus – auf dem Eis oder zuhause', points: 90 },
          { label: 'Feedback vom Coach geholt – und umgesetzt', points: 110 },
          { label: 'Der Fokus sitzt: im Spiel gezeigt 🏒', points: 150 },
        ],
      },
      {
        id: 'elli-kreativ',
        cat: 'leben',
        icon: '🎨',
        title: 'Kreativ dranbleiben',
        text: 'Malen und Basteln sind dein Ding – und das bleibt so. Auch in Florida, auch wenn viel los ist.',
        note: 'Klein ist okay. Zehn Minuten am Tag schlagen einmal im Monat drei Stunden.',
        steps: [
          { label: 'Kreativ-Ecke & Material bereit', points: 30 },
          { label: 'Eine Woche lang jeden Tag was Kreatives', points: 60 },
          { label: 'Ein Projekt komplett fertig gemacht', points: 100 },
          { label: 'Etwas davon gezeigt – und sei’s nur der Gruppe 🙈', points: 120 },
          { label: '30 kreative Sessions geschafft 🎨', points: 150 },
        ],
      },
    ],
    quests: [
      // 🏒 Eishockey & Sport
      { id: 'elli-fokus', cat: 'sport', icon: '🎯', title: 'Dein Eishockey-Fokus', points: 25,
        text: 'Schreib auf, was auf dem Eis als Erstes besser werden soll – und woran du merkst, dass es geklappt hat.',
        input: { label: 'Mein Fokus:', placeholder: 'z. B. Rückwärts-Übersetzen ohne Wackeln …', rows: 2 } },
      { id: 'elli-coach', cat: 'sport', icon: '🗣️', title: 'Coach fragen', points: 30, after: 4,
        text: 'Frag nach dem Training deinen Coach: „Was ist das eine, woran ich arbeiten sollte?“ Dann zuhören, nicht verteidigen 😌',
        input: { label: 'Was hat der Coach gesagt?', placeholder: '…', rows: 2 } },
      { id: 'elli-profi', cat: 'sport', icon: '📺', title: 'Profi-Analyse', points: 30, after: 7,
        text: 'Schau dir ein NHL-Spiel (oder Highlights) an und achte nur auf eine Spielerin oder einen Spieler auf deiner Position. Was machen die anders?' },
      { id: 'elli-volley-neu', cat: 'soziales', icon: '🏖️', title: 'Volleyball mit Neuen', points: 40, after: 9,
        text: 'Spiel einmal mit Leuten, die du noch nicht kennst – Beach, Halle, Park. Florida hat genug Sand 🏐' },
      // 🧘 Ausruhen, Selbstliebe, Handy
      { id: 'elli-handy-nacht', cat: 'leben', icon: '📵', title: 'Handy schläft woanders', points: 35, after: 2,
        text: 'Leg dein Handy eine Nacht lang außer Reichweite vom Bett. Wecker? Ein echter Wecker kostet fünf Euro ⏰' },
      { id: 'elli-drei-dinge', cat: 'leben', icon: '🤍', title: 'Drei Dinge an mir', points: 30, after: 5,
        text: 'Schreib drei Dinge auf, die du an dir magst. Nicht, was andere an dir mögen – was DU magst.',
        input: { label: 'Drei Dinge:', placeholder: '1. …\n2. …\n3. …', rows: 3 } },
      { id: 'elli-journal7', cat: 'leben', icon: '📓', title: 'Sieben Tage Journal', points: 50, after: 4,
        text: 'Schreib sieben Tage hintereinander ins Journal. Drei Sätze reichen – unter „Kora fragt“ liegen jeden Tag neue Anfänge 😌' },
      { id: 'elli-recovery', cat: 'leben', icon: '🛋️', title: 'Recovery-Tag', points: 40, after: 12,
        text: 'Plan einen halben Tag nur zum Ausruhen ein. Kein Programm, kein schlechtes Gewissen. Nap ausdrücklich erlaubt 😴' },
      // ✨ Ausprobieren & Ziele
      { id: 'elli-toepfern', cat: 'leben', icon: '🏺', title: 'Töpfern ausprobieren', points: 60, after: 2,
        text: 'Such dir einen Töpferkurs oder ein Pottery-Studio in der Nähe und mach was aus Ton. Krumm ist erlaubt – krumm ist Charakter.' },
      { id: 'elli-toepfern2', cat: 'leben', icon: '🎨', title: 'Fertig glasiert', points: 45, requires: 'elli-toepfern',
        text: 'Mach ein Töpferstück richtig fertig – glasiert, gebrannt, benutzbar. Foto in die Gruppe? 👀' },
      { id: 'elli-fuehrerschein', cat: 'struktur', icon: '🚗', title: 'Führerschein-Plan', points: 35, after: 3,
        text: 'Finde raus, was du für den Führerschein brauchst: Fahrschule, Kosten, Erste-Hilfe-Kurs, Sehtest. Schreib dir die Schritte auf.',
        input: { label: 'Deine Schritte:', placeholder: '1. Fahrschule raussuchen …', rows: 4 } },
      { id: 'elli-erstehilfe', cat: 'struktur', icon: '🩹', title: 'Erste-Hilfe-Kurs', points: 50, requires: 'elli-fuehrerschein',
        text: 'Mach den Erste-Hilfe-Kurs – brauchst du eh für den Führerschein. Und danach bist du die, die im Notfall weiß, was zu tun ist 💪' },
      { id: 'elli-job', cat: 'struktur', icon: '💼', title: 'Job-Plan', points: 35, after: 6,
        text: 'Schreib auf, was für ein Job es werden soll – und drei Orte, wo du dich bewerben könntest.',
        input: { label: 'Job & drei Orte:', placeholder: 'Ich will … · 1. … 2. … 3. …', rows: 3 } },
      { id: 'elli-bewerbung', cat: 'struktur', icon: '📨', title: 'Bewerbung raus', points: 50, requires: 'elli-job',
        text: 'Schick eine Bewerbung ab. Eine reicht für heute – Hauptsache, sie ist draußen 💼' },
      // 🎧 Musik, Serien, Zocken
      { id: 'elli-zelda', cat: 'leben', icon: '🗡️', title: 'Zelda als Pause', points: 25, after: 3,
        text: 'Zock eine Runde Zelda als bewusste Pause – ein Schrein oder Dungeon, dann Konsole aus. Recovery zählt.' },
      { id: 'elli-b99', cat: 'soziales', icon: '🕵️', title: 'Brooklyn-99-Abend', points: 30, after: 6,
        text: 'Schau eine Folge Brooklyn 99 mit jemandem – zusammen auf der Couch oder per Call mit Charly. Noice.' },
      { id: 'elli-top10', cat: 'leben', icon: '🎶', title: 'Deine Top 10', points: 30, after: 4,
        text: 'Schreib deine zehn Lieblingssongs gerade auf – twenty-one pilots, Lorde, Kraftklub und alles andere. Die Reihenfolge ist das Schwierige.',
        input: { label: 'Deine Top 10:', placeholder: '1. …\n2. …', rows: 5 } },
      { id: 'elli-playlist', cat: 'soziales', icon: '📀', title: 'Playlist für die Gruppe', points: 35, after: 18,
        text: 'Mach eine Playlist mit zehn Songs, die nach dir klingen – und teil sie in der Gruppe 🎧' },
      // 🎨 Kreativ & Florida
      { id: 'elli-spontan', cat: 'leben', icon: '🎲', title: 'Ganz spontan', points: 30,
        text: 'Mach heute eine Sache, die auf keiner Liste steht. Einfach, weil du Lust hast.',
        input: { label: 'Was war’s?', placeholder: 'Spontan, ohne Plan …', rows: 2 } },
      { id: 'elli-heimat', cat: 'soziales', icon: '📞', title: 'Anruf nach Hause', points: 25, after: 3,
        text: 'Ruf jemanden in Deutschland an. Zeitverschiebung im Blick behalten 😉' },
      { id: 'elli-usa', cat: 'leben', icon: '📸', title: 'Amerika-Moment', points: 35, after: 7,
        text: 'Mach ein Foto von etwas, das du in Deutschland vermissen wirst – und schick es in die Gruppe.' },
      { id: 'elli-ecke', cat: 'struktur', icon: '🖌️', title: 'Kreativ-Ecke', points: 30, after: 1,
        text: 'Richte dir einen kleinen Platz ein, an dem dein Material griffbereit liegt. Was rumliegt, wird benutzt.' },
      { id: 'elli-skizzenbuch', cat: 'leben', icon: '📓', title: 'Florida-Skizzenbuch', points: 40, after: 5,
        text: 'Fang ein Skizzenbuch über deine Zeit drüben an – die ersten drei Seiten reichen.' },
      { id: 'elli-kompliment', cat: 'leben', icon: '💬', title: 'Kompliment annehmen', points: 25, after: 9,
        text: 'Wenn dir heute jemand ein Kompliment macht: nicht abwinken. Einfach „Danke“ sagen. Mehr nicht 😌' },
      { id: 'elli-zeigen', cat: 'soziales', icon: '🖼️', title: 'Zeig’s uns', points: 40, after: 14,
        text: 'Schick eine Sache, die du gemalt oder gebastelt hast, in die Gruppe. Ohne „ist nicht so gut geworden“ davor 💅' },
    ],
  },
};

// Einmal-Quests für alle – tauchen mit der Zeit auf (kleine wachsende Datenbank)
export const COMMON_QUESTS = [
  { id: 'c-sonnenaufgang', cat: 'leben', icon: '🌅', title: 'Sonnenaufgang', points: 40, after: 3,
    text: 'Steh einmal früh genug auf, um dir den Sonnenaufgang anzuschauen.' },
  { id: 'c-schrank', cat: 'struktur', icon: '🚪', title: 'Der große Schrank', points: 50, after: 7,
    text: 'Miste einen kompletten Schrank aus. Was du ein Jahr nicht getragen hast, darf gehen.' },
  { id: 'c-ausflug', cat: 'soziales', icon: '🗺️', title: 'Tagesausflug', points: 60, after: 14,
    text: 'Fahr mit jemandem an einen Ort, an dem ihr noch nie wart.' },
  { id: 'c-erstes-mal', cat: 'leben', icon: '✨', title: 'Zum ersten Mal', points: 50, after: 21,
    text: 'Mach heute etwas, das du noch nie in deinem Leben gemacht hast.',
    input: { label: 'Was hast du zum ersten Mal gemacht?', placeholder: 'Erzähl!', rows: 2 } },
  { id: 'c-brief', cat: 'leben', icon: '📮', title: 'Brief an dich', points: 50, after: 30,
    text: 'Schreib einen Brief an dein Ich in einem Jahr. Versteck ihn gut.' },
  { id: 'c-spieleabend', cat: 'soziales', icon: '🎲', title: 'Spieleabend', points: 60, after: 45,
    text: 'Organisier einen Spieleabend mit Freunden – Snacks inklusive.' },
  { id: 'c-sportziel', cat: 'sport', icon: '🏅', title: 'Monatsziel', points: 80, after: 60,
    text: 'Setz dir ein Sportziel für die nächsten vier Wochen – und schaff es.',
    goal: { label: 'Dein Sportziel für die nächsten vier Wochen:', placeholder: 'z. B. 12× joggen, 50 Liegestütze am Stück …', days: 28 } },
];

export function profileFor(state) {
  return PROFILES[(state?.name || '').trim().toLowerCase()] || null;
}

// An wie vielen Tagen wurden schon Punkte gesammelt?
export function activeDays(state) {
  return Object.values(state.history || {}).filter((d) => Object.values(d).some((p) => p > 0)).length;
}

// Alle Einmal-Quests dieser Person (persönliche + allgemeine)
export function oneTimeQuests(state) {
  return [...(profileFor(state)?.quests || []), ...groupQuestsFor(state?.name), ...COMMON_QUESTS];
}

// requires = ID einer anderen Einmal-Quest, die vorher erledigt sein muss
const unlocked = (q, state) => !q.requires || Boolean(state.questDone?.[q.requires]);

export function availableQuests(state) {
  const days = activeDays(state);
  return oneTimeQuests(state).filter((q) => !state.questDone?.[q.id] && (q.after || 0) <= days && unlocked(q, state));
}

export function lockedQuestCount(state) {
  const days = activeDays(state);
  return oneTimeQuests(state).filter((q) => !state.questDone?.[q.id] && ((q.after || 0) > days || !unlocked(q, state))).length;
}

export function mainQuests(state) {
  const m = profileFor(state)?.main;
  const own = (typeof m === 'function' ? m(state) : m) || [];
  return xmasOn(state) ? [xmasQuest(), ...own] : own;
}

// Main-Quest-Fortschritt. Normal: Etappen nacheinander (mainDone[id] = Anzahl).
// free: true → jede Etappe einzeln, Reihenfolge egal (mainDone['id.i'] = 1 – mergt per Max wie der Rest).
export function mainStepDone(state, m, i) {
  return m.free ? (state.mainDone?.[`${m.id}.${i}`] || 0) >= 1 : i < (state.mainDone?.[m.id] || 0);
}
export function mainDoneCount(state, m) {
  return m.steps.filter((_, i) => mainStepDone(state, m, i)).length;
}

// 🎄 Weihnachts-Special 2026: Main Quest für alle außer Alina, bis einschließlich 26.12.
// Drei einfache Schritte, frei abhakbar, zusammen 400 P. Danach verschwindet die Karte von selbst.
// (In der Rangliste landen nur Punkte, keine Quest-Namen.)
const XMAS_ID = 'xmas-2026';
const XMAS_LAST = '2026-12-26';
const XMAS_SKIP = ['alina'];
function xmasOn(state) {
  const key = (state?.name || '').trim().toLowerCase();
  return Boolean(key) && !XMAS_SKIP.includes(key) && new Date().toLocaleDateString('sv') <= XMAS_LAST;
}
function xmasQuest() {
  const d = Math.round((new Date(XMAS_LAST) - new Date(new Date().toLocaleDateString('sv'))) / 864e5);
  const left = d <= 0 ? 'heute ist der letzte Tag!' : d === 1 ? 'nur noch heute und morgen.' : `noch ${d + 1} Tage.`;
  return {
    id: XMAS_ID,
    free: true,
    pin: true, // ganz oben im Quests-Tab
    badge: '🎄 Weihnachts-Special',
    cat: 'soziales',
    icon: '🎄',
    title: 'Weihnachtsaufgabe für alle',
    text: `Drei kleine Weihnachtsdinge, 400 Punkte. Läuft nur bis zum 26.12. – ${left}`,
    note: 'Reihenfolge egal – hak einfach ab, was du geschafft hast. Tipp für den Gruß: Kora richtet ihn auch aus (Kora antippen → „Jemandem was ausrichten“).',
    steps: [
      { label: '💌 Jemandem aus der Crew frohe Weihnachten gewünscht', points: 100 },
      { label: '🍪 Was Weihnachtliches gemacht: Plätzchen, Weihnachtsfilm, Weihnachtsmarkt oder Geschenke einpacken', points: 125 },
      { label: '📸 Ein weihnachtliches Tagesfoto geteilt', points: 175 },
    ],
  };
}
// Einmalige Kora-Nachricht dazu (kora.js hängt sie an die Profil-Specials an)
export function seasonSpecials(state) {
  if (!xmasOn(state)) return [];
  return [{ id: 'xmas-2026', after: 0, mood: 'starry', button: '🎄 Zeig her!', next: 'xmasGo',
    text: 'Ho ho ho 🎅 Weihnachts-Special! Bis zum 26.12. gibt’s eine Weihnachtsaufgabe für alle: drei kleine Sachen, zusammen 400 Punkte. Reihenfolge egal 🎁' }];
}
const XMAS_DIALOGS = {
  xmasGo: {
    mood: 'love',
    text: 'Liegt ganz oben bei den Quests. Frohe Weihnachten 🎄',
    options: [
      { label: '🎁 Zu den Quests', go: '#/quests' },
      { label: 'Später 👋', close: true },
    ],
  },
};

// Alle Dialog-Schritte aller Profile (für dialogs.js)
export const PROFILE_DIALOGS = Object.assign({}, DETOX_DIALOGS, XMAS_DIALOGS, ...Object.values(PROFILES).map((p) => p.dialogs || {}));

// ---------- Profilbild ----------

export function avatarSrc(state) {
  if (state.avatarData) return state.avatarData;
  if (state.avatarOff) return null;
  const a = profileFor(state)?.avatar;
  return a ? `${import.meta.env.BASE_URL}avatars/${a}.webp` : null;
}

export function presetAvatar(name) {
  const a = PROFILES[(name || '').trim().toLowerCase()]?.avatar;
  return a ? `${import.meta.env.BASE_URL}avatars/${a}.webp` : null;
}

export function avatarHtml(state, size = 48, extra = '') {
  const src = avatarSrc(state);
  const letter = (state.name || '?').trim().slice(0, 1).toUpperCase();
  return src
    ? `<img class="avatar ${extra}" src="${src}" alt="" style="--size:${size}px" draggable="false" />`
    : `<span class="avatar avatar-letter ${extra}" style="--size:${size}px">${letter.replace(/[<>&"]/g, '')}</span>`;
}

export const toneOf = (state) => profileFor(state)?.tone || 'normal';