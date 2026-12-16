// The Daily Offer – Kora als Game Director.
//
// Jeden Tag stellt Kora drei Angebote zusammen (eins pro Kategorie). Die Auswahl
// passiert lokal auf dem Handy und berücksichtigt:
//   • deine Interessen (aus dem Start-Menü)
//   • vernachlässigte Kategorien (wenig Punkte in den letzten 7 Tagen)
//   • aufgeschobene Quests (z. B. seit Tagen nicht gesaugt)
//   • deine bisherigen Entscheidungen (angenommen / abgelehnt)
//   • deine Stimmung vom Check-in (müde → leichtere Angebote)
// Innerhalb eines Tages bleibt die Auswahl gleich (fester Zufall pro Tag).
import { categories } from './categories.js';
import { dayKey } from './store.js';

// Interessen: Oberbegriff + Unterkategorien ("kreativ.zeichnen"). Wer eine Unterkategorie wählt,
// hat automatisch auch den Oberbegriff. Angebote mit passender Unterkategorie kommen noch öfter.
export const INTERESTS = [
  { id: 'kreativ', label: '🎨 Kunst & Kreatives', subs: [['zeichnen', '✏️ Zeichnen'], ['malen', '🖌️ Malen'], ['basteln', '✂️ Basteln'], ['foto', '📷 Fotografie'], ['schreiben', '📝 Schreiben'], ['handarbeit', '🧶 Nähen & Stricken']] },
  { id: 'musik', label: '🎸 Musik', subs: [['gitarre', '🎸 Gitarre & Bass'], ['klavier', '🎹 Klavier'], ['singen', '🎤 Singen'], ['hoeren', '🎧 Musik hören'], ['produzieren', '🎛️ Songs & Beats machen']] },
  { id: 'sport', label: '💪 Sport & Bewegung', subs: [['laufen', '🏃 Laufen'], ['kraft', '🏋️ Fitness & Kraft'], ['yoga', '🧘 Yoga & Dehnen'], ['tanzen', '💃 Tanzen'], ['rad', '🚴 Radfahren'], ['ballsport', '⚽ Ballsport'], ['kampf', '🥊 Boxen & Kampfsport']] },
  { id: 'lesen', label: '📚 Lesen & Lernen', subs: [['buecher', '📖 Bücher'], ['podcasts', '🎙️ Podcasts'], ['sprachen', '🔤 Sprachen'], ['wissen', '🧠 Wissen & Dokus'], ['news', '📰 Nachrichten']] },
  { id: 'kochen', label: '🍳 Kochen & Essen', subs: [['kochen', '🍲 Kochen'], ['backen', '🧁 Backen'], ['gesund', '🥗 Gesund essen']] },
  { id: 'natur', label: '🌳 Natur & Draußen', subs: [['spazieren', '🚶 Spazieren'], ['wandern', '🥾 Wandern'], ['pflanzen', '🪴 Pflanzen & Garten'], ['himmel', '🌌 Sterne & Himmel'], ['tiere', '🐾 Tiere']] },
  { id: 'achtsam', label: '🧘 Achtsamkeit', subs: [['atmen', '🫧 Meditation & Atmen'], ['journal', '📔 Journaling'], ['rituale', '🍵 Kleine Rituale'], ['selfcare', '🛁 Self-Care'], ['offline', '📵 Weniger Handy']] },
  { id: 'gaming', label: '🎮 Gaming & Digitales', subs: [['games', '🕹️ Videospiele'], ['stream', '📺 Streaming'], ['content', '📱 Content & TikTok'], ['ordnung', '🗂️ Digital aufräumen']] },
  { id: 'freunde', label: '👥 Freunde & Familie', subs: [['treffen', '🍻 Treffen & Pläne'], ['telefon', '📞 Telefonieren'], ['familie', '👨‍👩‍👧 Familie'], ['nett', '💌 Anderen eine Freude machen']] },
];
export const subId = (main, sub) => `${main}.${sub}`;
// Label für Ober- oder Unterkategorie (ohne Emoji)
export function interestLabel(id) {
  const [main, sub] = String(id).split('.');
  const m = INTERESTS.find((i) => i.id === main);
  const l = sub ? m?.subs.find(([k]) => k === sub)?.[1] : m?.label;
  return (l || '').replace(/^\S+\s/, '');
}

// min: Dauer in Minuten (null = über den Tag verteilt)
// tags: passende Interessen · task: zugehörige Quest (für "aufgeschoben")
// input / count: beim Erledigen was aufschreiben bzw. eine Zahl eintragen (wie bei den Quests)
// easy: geht auch an müden Tagen
export const OFFERS = [
  // ---------- Struktur ----------
  { id: 'speedrun', cat: 'struktur', icon: '⏱️', title: 'The Speedrun', min: 12, task: 'zimmer',
    text: 'Wie stark kannst du dein Zimmer in nur 12 Minuten verändern?' },
  { id: 'five-things', cat: 'struktur', icon: '✋', title: 'Five Things', min: 5, easy: true,
    text: 'Räum genau fünf Dinge weg, die gerade nicht an ihrem Platz sind.' },
  { id: 'clean-desk', cat: 'struktur', icon: '🖥️', title: 'Clean Desk', min: 10,
    text: 'Schreibtisch komplett frei machen – nur was du wirklich brauchst, darf bleiben.' },
  { id: 'dust-revenge', effort: 1.1, cat: 'struktur', icon: '🧹', title: 'Revenge of the Dust', min: 35, task: 'staubsaugen',
    text: 'Der Staubsauger wartet schon auf dich. Einmal komplett durch – Ecken inklusive.' },
  { id: 'sink-zero', cat: 'struktur', icon: '🚰', title: 'Sink Zero', min: 10, task: 'geschirr',
    text: 'Spüle leer, Arbeitsfläche frei – ein sauberer Neustart für die Küche.' },
  { id: 'laundry', cat: 'struktur', icon: '🧺', title: 'Laundry Mission', min: 15,
    text: 'Eine Ladung Wäsche: waschen, aufhängen oder zusammenlegen – du entscheidest.' },
  { id: 'the-drawer', cat: 'struktur', icon: '🗄️', title: 'The Drawer', min: 10,
    text: 'Eine einzige Schublade komplett ausmisten. Was findest du darin?' },
  { id: 'tomorrow-me', cat: 'struktur', icon: '📝', title: 'Tomorrow-Me', min: 5, easy: true,
    text: 'Schreib dir drei Dinge auf, die morgen wichtig sind. Dein Zukunfts-Ich dankt dir.' },
  { id: 'digital-clean', cat: 'struktur', icon: '📱', title: 'Digital Declutter', min: 10, easy: true, tags: ['gaming'],
    text: 'Lösch 30 alte Screenshots oder räum deinen Handy-Homescreen auf.' },
  { id: 'hallway', cat: 'struktur', icon: '🚪', title: 'First Impression', min: 10, task: 'flur',
    text: 'Der Flur ist das Erste, was man sieht. Schuhe, Jacken, Kram – 10 Minuten Ordnung.' },

  // ---------- Leben & Gesundheit ----------
  { id: 'talent-test', effort: 1.25, cat: 'leben', icon: '🎵', title: 'The Talent Test', min: 15, tags: ['musik'],
    text: 'Schaffst du es, ein komplett eigenes kurzes Musikstück aufzunehmen – ohne Vorbereitung?' },
  { id: 'practice', cat: 'leben', icon: '🎸', title: 'Practice Session', min: 20, tags: ['musik'],
    text: '20 Minuten üben – und zwar genau das Stück, das du noch nicht kannst.' },
  { id: 'chapter-one', cat: 'leben', icon: '📖', title: 'Chapter One', min: 15, tags: ['lesen'], easy: true,
    text: 'Lies 15 Minuten in einem Buch. Handy in einen anderen Raum.' },
  { id: 'brain-snack', cat: 'leben', icon: '🧠', title: 'Brain Snack', min: 10, tags: ['lesen'], easy: true,
    text: 'Lerne heute etwas Neues: ein Erklärvideo, ein Artikel oder zehn Vokabeln.' },
  { id: 'blind-sketch', cat: 'leben', icon: '✏️', title: 'Blind Sketch', min: 10, tags: ['kreativ'],
    text: 'Zeichne einen Gegenstand in deinem Zimmer – ohne aufs Blatt zu schauen.' },
  { id: 'photo-hunt', cat: 'leben', icon: '📷', title: 'Photo Hunt', min: 15, tags: ['kreativ', 'natur'],
    text: 'Mach fünf Fotos von Dingen, die dir heute gefallen. Nur fünf.' },
  { id: 'chefs-special', effort: 1.1, cat: 'leben', icon: '👨‍🍳', title: 'Chef’s Special', min: 30, tags: ['kochen'], task: 'gekocht',
    text: 'Koch was mit dem, was gerade da ist – aber einmal anders als sonst (neues Gewürz, neue Kombi).' },
  { id: 'vitamin', cat: 'leben', icon: '🥝', title: 'Vitamin Boost', min: 5, tags: ['kochen'], easy: true, task: 'fruechte',
    text: 'Mach dir einen kleinen Snack aus Obst oder Gemüse – schön angerichtet.' },
  { id: 'sunlight', cat: 'leben', icon: '☀️', title: 'Sunlight Walk', min: 20, tags: ['natur'],
    text: '20 Minuten raus – ohne Kopfhörer. Was hörst du alles?' },
  { id: 'reset', cat: 'leben', icon: '🫧', title: 'Reset Button', min: 5, tags: ['achtsam'], easy: true,
    text: 'Fünf Minuten bewusst atmen. Einfach sitzen, nichts tun, nichts müssen.' },
  { id: 'three-good', cat: 'leben', icon: '🌟', title: 'Three Good Things', min: 5, tags: ['achtsam'], easy: true, task: 'journal',
    text: 'Schreib drei Dinge auf, die heute gut waren. Auch kleine zählen.',
    input: { label: 'Drei gute Dinge von heute:', placeholder: '1. …\n2. …\n3. …', rows: 4 } },
  { id: 'offline-hour', effort: 0.6, cat: 'leben', icon: '📵', title: 'Offline Hour', min: 60, tags: ['achtsam'],
    text: 'Eine ganze Stunde ohne Handy. Kora passt so lange auf die App auf.' },
  { id: 'say-hi', cat: 'leben', icon: '💬', title: 'Say Hi', min: 10, tags: ['freunde'], easy: true,
    text: 'Melde dich bei jemandem, von dem du lange nichts gehört hast.' },
  { id: 'hydration', cat: 'leben', icon: '💧', title: 'Hydration Quest', min: null, easy: true,
    text: 'Trink heute sechs Gläser Wasser. Über den Tag verteilt.' },
  { id: 'level-design', cat: 'leben', icon: '🕹️', title: 'Level Design', min: 10, tags: ['gaming', 'kreativ'], easy: true,
    text: 'Denk dir eine eigene Quest aus und füge sie in einer Kategorie hinzu. Du bist jetzt Game Designer.' },

  // ---------- Sport ----------
  { id: 'comeback', cat: 'sport', icon: '🔥', title: 'The Comeback', min: 8, easy: true,
    text: 'Eine kurze, leichte Bewegungseinheit. Heute geht es nur ums Anfangen.' },
  { id: 'push-limit', effort: 1.3, cat: 'sport', icon: '💪', title: 'Push Limit', min: 10, task: 'liegestuetze',
    text: 'Schaffst du heute einen Liegestütz mehr als beim letzten Mal?' },
  { id: 'plank-duel', effort: 1.3, cat: 'sport', icon: '🧱', title: 'Plank Duel', min: 5,
    text: 'Halte die Plank so lange du kannst. Pause. Und dann versuchst du, dich selbst zu schlagen.' },
  { id: 'seven-storm', effort: 1.35, cat: 'sport', icon: '⚡', title: 'Seven Minute Storm', min: 7,
    text: 'Sieben Minuten Ganzkörper-Workout, keine Pause. Kurz, aber heftig.' },
  { id: 'stretch', cat: 'sport', icon: '🧘', title: 'Stretch & Chill', min: 10, tags: ['achtsam'], easy: true,
    text: 'Zehn Minuten dehnen. Dein Rücken wird dir danken.' },
  { id: 'stair-master', cat: 'sport', icon: '🪜', title: 'Stair Master', min: 10,
    text: 'Zehnmal die Treppe hoch und runter. Zähl laut mit.' },
  { id: 'into-the-wild', effort: 1.15, cat: 'sport', icon: '🏃', title: 'Into the Wild', min: 25, tags: ['natur'],
    text: 'Joggen oder zügig gehen – aber auf einer Strecke, die du noch nie gelaufen bist.' },
  { id: 'dance-break', cat: 'sport', icon: '💃', title: 'Dance Break', min: 10, tags: ['musik'], easy: true,
    text: 'Drei Lieder, volle Lautstärke, tanzen. Niemand guckt zu.' },
  { id: 'squat-ladder', effort: 1.2, cat: 'sport', icon: '🦵', title: 'Squat Ladder', min: 10, task: 'squats',
    text: '1, 2, 3 … bis 10 Squats mit kurzen Pausen. Macht zusammen 55.' },
  { id: 'gaming-reps', cat: 'sport', icon: '🎮', title: 'Respawn Reps', min: null, tags: ['gaming'],
    text: 'Heute beim Zocken: Jedes Mal, wenn du verlierst oder stirbst, 5 Squats.' },

  // ---------- Mehr Struktur ----------
  { id: 'fridge-check', cat: 'struktur', icon: '🧊', title: 'Fridge Check', min: 10, tags: ['kochen'],
    text: 'Kühlschrank durchschauen: Abgelaufenes raus, Rest ordentlich hinstellen.' },
  { id: 'bed-reset', cat: 'struktur', icon: '🛏️', title: 'Fresh Sheets', min: 15,
    text: 'Bett frisch beziehen. Heute Abend dankt dir dein Rücken – und deine Nase.' },
  { id: 'two-minute', cat: 'struktur', icon: '⏲️', title: 'Two-Minute Rule', min: 10, easy: true,
    text: 'Alles, was weniger als zwei Minuten dauert: sofort erledigen. 10 Minuten lang.' },
  { id: 'trash-run', cat: 'struktur', icon: '🗑️', title: 'Trash Run', min: 5, easy: true,
    text: 'Alle Mülleimer leeren und runterbringen. Schnell, befriedigend, fertig.' },
  { id: 'clothes-chair', cat: 'struktur', icon: '🪑', title: 'The Chair', min: 10,
    text: 'Der Klamottenstuhl. Du weißt, welcher. Heute wird er befreit.' },
  { id: 'inbox-zero', cat: 'struktur', icon: '📧', title: 'Inbox Zero-ish', min: 10, easy: true,
    text: 'Zehn Minuten Mails oder Nachrichten beantworten, die schon zu lange warten.' },
  { id: 'plant-care', cat: 'struktur', icon: '🪴', title: 'Plant Parent', min: 5, easy: true, tags: ['natur'],
    text: 'Pflanzen gießen, welke Blätter ab, kurz mit ihnen reden. Wirklich.' },
  { id: 'bathroom-blitz', effort: 1.1, cat: 'struktur', icon: '🚿', title: 'Bathroom Blitz', min: 15,
    text: 'Waschbecken, Spiegel, Klo – 15 Minuten und das Bad glänzt.' },
  { id: 'bag-dump', cat: 'struktur', icon: '🎒', title: 'Bag Dump', min: 5, easy: true,
    text: 'Rucksack oder Tasche komplett ausleeren. Was davon braucht da wirklich keiner?' },
  { id: 'week-plan', cat: 'struktur', icon: '🗓️', title: 'Week Planner', min: 10,
    text: 'Plan die nächsten sieben Tage grob: Termine, eine Sport-Session, eine Pause.' },
  { id: 'donate-box', cat: 'struktur', icon: '📦', title: 'Kann-weg-Kiste', min: 10,
    text: 'Such fünf Dinge, die du nicht mehr brauchst, und leg sie in eine Kiste oder Tüte. Was damit passiert, entscheidest du später.' },
  { id: 'window-wipe', cat: 'struktur', icon: '🪟', title: 'Clear View', min: 10,
    text: 'Ein Fenster putzen. Nur eins. Und dann staunen, wie viel heller es ist.' },

  // ---------- Mehr Leben & Gesundheit ----------
  { id: 'new-recipe', cat: 'leben', icon: '🥗', title: 'Rainbow Plate', min: 20, tags: ['kochen'], task: 'gekocht',
    text: 'Eine Mahlzeit mit mindestens vier verschiedenen Farben. Je bunter, desto besser.' },
  { id: 'podcast-walk', cat: 'leben', icon: '🎧', title: 'Podcast Walk', min: 25, tags: ['lesen', 'natur'],
    text: 'Eine Folge von einem Podcast, der dich interessiert – beim Spazierengehen.' },
  { id: 'cold-splash', cat: 'leben', icon: '🧊', title: 'Cold Splash', min: 5, easy: true,
    text: 'Zum Ende der Dusche 30 Sekunden kalt. Danach fühlst du dich wie ein Superheld.' },
  { id: 'sky-watch', cat: 'leben', icon: '🌌', title: 'Sky Watch', min: 10, tags: ['natur', 'achtsam'], easy: true,
    text: 'Zehn Minuten in den Himmel schauen – Wolken, Sterne oder Sonnenuntergang.' },
  { id: 'doodle', cat: 'leben', icon: '🖍️', title: 'Doodle Time', min: 10, tags: ['kreativ'], easy: true,
    text: 'Kritzel zehn Minuten ohne Plan. Vielleicht entsteht ja ein Quokka? 🦘' },
  { id: 'song-learn', effort: 1.1, cat: 'leben', icon: '🎶', title: 'Lyrics Master', min: 15, tags: ['musik'],
    text: 'Lerne den Text von einem Lied komplett auswendig. Dann einmal laut mitsingen.' },
  { id: 'body-scan', cat: 'leben', icon: '🫀', title: 'Body Scan', min: 10, tags: ['achtsam'], easy: true,
    text: 'Leg dich hin und spür nacheinander in jeden Körperteil. Von den Zehen bis zum Kopf.' },
  { id: 'tea-ritual', cat: 'leben', icon: '🍵', title: 'Tea Ritual', min: 10, tags: ['achtsam'], easy: true,
    text: 'Mach dir einen Tee und trink ihn ohne Handy. Nur du und die Tasse.' },
  { id: 'new-word', cat: 'leben', icon: '🔤', title: 'Word of the Day', min: 5, tags: ['lesen'], easy: true,
    text: 'Lern ein neues Wort (gern auf Englisch) und benutz es heute dreimal.' },
  { id: 'gaming-detox', cat: 'leben', icon: '🕹️', title: 'Retro Hour', min: 30, tags: ['gaming'],
    text: 'Spiel ein altes Lieblingsspiel – aber nur eine Runde und dann bewusst aufhören.' },
  { id: 'compliment-self', cat: 'leben', icon: '🪞', title: 'Mirror Talk', min: 5, easy: true,
    text: 'Sag deinem Spiegelbild drei nette Sachen. Ja, laut. Ja, das zählt.' },
  { id: 'friend-call', cat: 'leben', icon: '📞', title: 'Real Call', min: 15, tags: ['freunde'],
    text: 'Ruf jemanden an statt zu schreiben. Einfach so, ohne Grund.' },

  // ---------- Mehr Sport ----------
  { id: 'wall-sit', effort: 1.3, cat: 'sport', icon: '🧱', title: 'Wall Sit Challenge', min: 5,
    text: 'Setz dich an die Wand wie auf einen unsichtbaren Stuhl. Wie lange hältst du durch?' },
  { id: 'jump-rope', effort: 1.35, cat: 'sport', icon: '🪢', title: 'Invisible Rope', min: 8,
    text: 'Seilspringen – mit oder ohne Seil. 8 Runden à 30 Sekunden.' },
  { id: 'walk-call', cat: 'sport', icon: '🚶', title: 'Walk & Talk', min: 20, tags: ['freunde'], easy: true,
    text: 'Telefonier mit jemandem – aber im Gehen. Zwei Quests in einer!' },
  { id: 'yoga-flow', cat: 'sport', icon: '🧘', title: 'Sun Salutation', min: 10, tags: ['achtsam'],
    text: 'Fünf Sonnengrüße hintereinander. Langsam, bewusst, mit Atmung.' },
  { id: 'burpee-ten', effort: 1.4, cat: 'sport', icon: '💥', title: 'Burpee Ten', min: 5,
    text: 'Zehn Burpees. Hart, kurz, und danach bist du offiziell wach.' },
  { id: 'balance', cat: 'sport', icon: '🦩', title: 'Flamingo', min: 5, easy: true,
    text: 'Eine Minute auf einem Bein stehen, dann wechseln. Bonus: Augen zu.' },
  { id: 'shadow-box', effort: 1.3, cat: 'sport', icon: '🥊', title: 'Shadow Boxing', min: 6,
    text: 'Drei Runden à zwei Minuten Schattenboxen. Musik an, Fäuste hoch!' },
  { id: 'step-goal', cat: 'sport', icon: '👟', title: 'Step Hunter', min: null, tags: ['natur'],
    text: 'Heute 6.000 Schritte. Nimm Treppen, geh Umwege, lauf beim Telefonieren.' },
  { id: 'core-five', effort: 1.25, cat: 'sport', icon: '🔥', title: 'Core Five', min: 5,
    text: 'Fünf Minuten Bauch: Crunches, Plank, Beinheben – je eine Minute, dann von vorn.' },
  { id: 'mobility', cat: 'sport', icon: '🌀', title: 'Mobility Minute', min: 8, easy: true,
    text: 'Schultern kreisen, Hüfte öffnen, Nacken lockern. Acht Minuten Wartung für den Körper.' },
  { id: 'game-dance', cat: 'sport', icon: '🕺', title: 'Just Dance', min: 15, tags: ['gaming', 'musik'],
    text: 'Ein Tanzspiel oder Tanzvideo nachmachen. 15 Minuten, volle Energie.' },

  // ---------- Immer machbar: Struktur ----------
  { id: 'surface-one', cat: 'struktur', icon: '🧽', title: 'One Surface', min: 5, easy: true,
    text: 'Such dir eine einzige Fläche aus (Nachttisch, Kommode, Regalbrett) und mach sie komplett frei und sauber.' },
  { id: 'floor-free', cat: 'struktur', icon: '🧦', title: 'Floor is Lava', min: 8, easy: true,
    text: 'Alles, was im Zimmer auf dem Boden liegt und da nicht hingehört, kommt weg.' },
  { id: 'dish-five', cat: 'struktur', icon: '🍽️', title: 'Dish Duty', min: 8, easy: true, task: 'geschirr',
    text: 'Spül oder räum genau das Geschirr weg, das gerade rumsteht. Nicht mehr, nicht weniger.' },
  { id: 'fold-now', cat: 'struktur', icon: '👕', title: 'Fold It', min: 10,
    text: 'Leg die Wäsche zusammen, die gerade rumliegt – oder sortier einen Stapel Klamotten im Schrank neu.' },
  { id: 'mini-plan', cat: 'struktur', icon: '📋', title: 'Mini Plan', min: 5, easy: true,
    text: 'Schreib auf, was du heute noch schaffen willst – maximal drei Punkte. Hak mindestens einen ab.' },
  { id: 'reset-room', cat: 'struktur', icon: '🔁', title: '10-Minute Reset', min: 10,
    text: 'Timer auf 10 Minuten: Zimmer so aufräumen, als würde gleich Besuch kommen.' },
  { id: 'shopping-list', cat: 'struktur', icon: '🛒', title: 'Smart List', min: 5, easy: true,
    text: 'Schau in Küche und Bad, was fehlt, und schreib eine Einkaufsliste. Nie wieder ohne Klopapier.' },
  { id: 'cable-chaos', cat: 'struktur', icon: '🔌', title: 'Cable Chaos', min: 10,
    text: 'Kabel und Ladegeräte entwirren, sortieren, und alles, was nirgends mehr reinpasst, aussortieren.' },
  { id: 'photo-clean', cat: 'struktur', icon: '🖼️', title: 'Gallery Cleanup', min: 10, easy: true,
    text: 'Lösch 50 Fotos aus deiner Galerie, die du nie wieder anschauen wirst. Doppelte, verwackelte, Screenshots.' },
  { id: 'app-purge', cat: 'struktur', icon: '🧹', title: 'App Purge', min: 5, easy: true,
    text: 'Lösch drei Apps, die du seit einem Monat nicht benutzt hast.' },
  { id: 'wipe-down', cat: 'struktur', icon: '🧴', title: 'Wipe Down', min: 5, easy: true,
    text: 'Einmal mit einem Tuch über Lichtschalter, Türklinken und Handy. Unsichtbar, aber wichtig.' },
  { id: 'tomorrow-outfit', cat: 'struktur', icon: '👗', title: 'Outfit Ready', min: 5, easy: true,
    text: 'Leg dir die Sachen für morgen raus. Morgen-Ich spart sich zehn Minuten Grübeln.' },
  { id: 'bag-pack', cat: 'struktur', icon: '🎒', title: 'Packed & Ready', min: 5, easy: true,
    text: 'Pack Tasche oder Rucksack für morgen fertig, bevor du schlafen gehst.' },
  { id: 'bed-make', cat: 'struktur', icon: '🛏️', title: 'Make the Bed', min: 3, easy: true,
    text: 'Bett machen. Richtig, mit Kissen aufschütteln. Sofort sieht das ganze Zimmer ordentlicher aus.' },
  { id: 'money-check', cat: 'struktur', icon: '💶', title: 'Money Check', min: 10,
    text: 'Schau einmal aufs Konto und schreib auf, wofür diese Woche Geld draufging. Ganz ohne Bewertung.' },
  { id: 'air-out', cat: 'struktur', icon: '🌬️', title: 'Fresh Air', min: 5, easy: true,
    text: 'Fünf Minuten Stoßlüften. Fenster ganz auf, kurz frieren, dann frische Luft genießen.' },

  // ---------- Immer machbar: Leben & Gesundheit ----------
  { id: 'veggie-plus', cat: 'leben', icon: '🥦', title: 'Plus One Veggie', min: 5, easy: true,
    text: 'Pack heute in eine Mahlzeit ein Gemüse oder Obst mehr als sonst.' },
  { id: 'early-night', cat: 'leben', icon: '🌙', title: 'Early Night', min: null, easy: true,
    text: 'Heute 30 Minuten früher ins Bett als sonst. Handy außer Reichweite.' },
  { id: 'screen-free-morning', cat: 'leben', icon: '🌅', title: 'Slow Morning', min: 15, easy: true,
    text: 'Die erste Viertelstunde nach dem Aufstehen ohne Handy. Erst Wasser, dann Welt.' },
  { id: 'water-first', cat: 'leben', icon: '🥛', title: 'Water First', min: 2, easy: true,
    text: 'Ein großes Glas Wasser, bevor du heute irgendwas anderes trinkst.' },
  { id: 'proper-meal', cat: 'leben', icon: '🍲', title: 'Proper Meal', min: 20,
    text: 'Iss heute eine Mahlzeit am Tisch, ohne Bildschirm. Schmeckt besser, versprochen.' },
  { id: 'posture', cat: 'leben', icon: '🦒', title: 'Posture Check', min: null, easy: true,
    text: 'Jedes Mal, wenn du heute aufs Handy schaust: Schultern runter, Rücken gerade.' },
  { id: 'gratitude-text', cat: 'leben', icon: '🙏', title: 'Thank You', min: 5, easy: true,
    text: 'Schreib dir einen Satz auf: Wofür bist du heute dankbar – und warum?' },
  { id: 'nice-music', cat: 'leben', icon: '🎶', title: 'Mood Song', min: 5, easy: true, tags: ['musik'],
    text: 'Such dir ein Lied, das genau zu deiner Laune passt, und hör es einmal ganz bewusst – Augen zu.' },
  { id: 'skin-care', cat: 'leben', icon: '🧖', title: 'Self-Care Minute', min: 10, easy: true,
    text: 'Gönn dir zehn Minuten Pflege: Gesichtsmaske, Eincremen, Haare – was dir guttut.' },
  { id: 'stretch-bed', cat: 'leben', icon: '🛌', title: 'Bedtime Stretch', min: 5, easy: true,
    text: 'Vor dem Schlafen fünf Minuten im Bett dehnen. Der Körper schläft danach besser ein.' },
  { id: 'brain-dump', cat: 'leben', icon: '🌀', title: 'Brain Dump', min: 5, easy: true, tags: ['achtsam'],
    text: 'Schreib alles auf, was dir gerade im Kopf rumschwirrt. Einfach raus damit – kein Mensch liest es.' },
  { id: 'mini-walk', cat: 'leben', icon: '🚶', title: 'Fresh Air Walk', min: 10, easy: true, tags: ['natur'],
    text: 'Zehn Minuten raus – um den Block reicht völlig. Kopf lüften.' },
  { id: 'no-snooze', cat: 'leben', icon: '⏰', title: 'No Snooze', min: null,
    text: 'Morgen beim ersten Wecker aufstehen. Kein Snooze. Du schaffst das!' },
  { id: 'eyes-break', cat: 'leben', icon: '👀', title: '20-20-20', min: null, easy: true,
    text: 'Heute alle 20 Minuten am Bildschirm: 20 Sekunden in die Ferne schauen. Deine Augen danken dir.' },
  { id: 'cozy-corner', cat: 'leben', icon: '🕯️', title: 'Cozy Corner', min: 10, easy: true,
    text: 'Mach dir eine gemütliche Ecke: Decke, Licht, Getränk – und bleib da zehn Minuten einfach sitzen.' },
  { id: 'favorite-thing', cat: 'leben', icon: '💛', title: 'Just for You', min: 15, easy: true,
    text: 'Mach 15 Minuten etwas, nur weil es dir Spaß macht. Kein Ziel, kein Nutzen.' },

  // ---------- Immer machbar: Sport ----------
  { id: 'squat-20', cat: 'sport', icon: '🦵', title: 'Twenty Squats', min: 3, easy: true, task: 'squats',
    text: '20 Kniebeugen, sauber und langsam. Egal wo, egal wann.' },
  { id: 'brush-squats', cat: 'sport', icon: '🪥', title: 'Brush & Squat', min: 3, easy: true,
    text: 'Beim Zähneputzen Kniebeugen oder auf Zehenspitzen wippen. Zwei Minuten, zwei Fliegen.' },
  { id: 'calf-raise', cat: 'sport', icon: '🦶', title: 'Calf Raises', min: 4, easy: true,
    text: '3 × 20 Wadenheben, an der Wand oder Treppenstufe. Brennt ganz schön!' },
  { id: 'lunge-walk', effort: 1.2, cat: 'sport', icon: '🚶‍♀️', title: 'Lunge Walk', min: 6,
    text: '3 Runden à 10 Ausfallschritte pro Bein. Durchs Zimmer oder den Flur entlang.' },
  { id: 'glute-bridge', cat: 'sport', icon: '🌉', title: 'Glute Bridge', min: 5,
    text: 'Auf den Rücken legen, Hüfte hoch. 3 × 15 Wiederholungen – oben kurz halten.' },
  { id: 'wall-push', cat: 'sport', icon: '🧱', title: 'Wall Push-ups', min: 4, easy: true,
    text: '3 × 12 Liegestütze an der Wand. Leicht? Dann geh weiter von der Wand weg.' },
  { id: 'march', cat: 'sport', icon: '🥁', title: 'Room March', min: 5, easy: true,
    text: 'Fünf Minuten auf der Stelle marschieren, Knie hoch, mit Musik. Geht sogar im Schlafanzug.' },
  { id: 'jumping-jacks', effort: 1.2, cat: 'sport', icon: '⭐', title: 'Star Jumps', min: 4,
    text: '4 Runden: 30 Hampelmänner, 30 Sekunden Pause.' },
  { id: 'neck-shoulder', cat: 'sport', icon: '💆', title: 'Desk Release', min: 5, easy: true, tags: ['achtsam'],
    text: 'Nacken und Schultern lockern: kreisen, dehnen, ausschütteln. Perfekt nach langem Sitzen.' },
  { id: 'hip-opener', cat: 'sport', icon: '🦋', title: 'Hip Opener', min: 8, easy: true,
    text: 'Schmetterlingssitz, Taube, tiefe Hocke – acht Minuten für deine Hüfte.' },
  { id: 'plank-30', cat: 'sport', icon: '⏳', title: 'Plank x3', min: 4,
    text: 'Drei Planks à 30 Sekunden. Zwischendurch 30 Sekunden Pause.' },
  { id: 'stairs-only', cat: 'sport', icon: '🪜', title: 'No Elevator', min: null, easy: true,
    text: 'Heute nur Treppe, nie Aufzug oder Rolltreppe. Jede Stufe zählt.' },
  { id: 'ten-ten', effort: 1.15, cat: 'sport', icon: '🔟', title: '10-10-10', min: 6,
    text: '10 Squats, 10 Liegestütze (gern auf Knien), 10 Sit-ups. Zwei Runden.' },
  { id: 'evening-walk', cat: 'sport', icon: '🌆', title: 'Evening Walk', min: 20, easy: true, tags: ['natur'],
    text: '20 Minuten Abendspaziergang. Gut für Verdauung, Kopf und Schlaf.' },
  { id: 'toe-touch', cat: 'sport', icon: '🙆', title: 'Toe Touch', min: 5, easy: true,
    text: 'Fünf Minuten Rückseite dehnen: Kommst du am Ende ein Stück tiefer als am Anfang?' },

  // ---------- Immer machbar: Wissen ----------
  { id: 'wiki-hole', cat: 'wissen', icon: '🕳️', title: 'Wiki Rabbit Hole', min: 10, easy: true, tags: ['lesen'],
    text: 'Öffne einen zufälligen Wikipedia-Artikel und klick dich zehn Minuten weiter. Wo landest du?' },
  { id: 'explain-it', cat: 'wissen', icon: '🧑‍🏫', title: 'Explain It', min: 10, tags: ['lesen'],
    text: 'Such dir eine Sache aus, die du nur halb verstehst (Zinsen? Gezeiten? WLAN?), und lies nach, bis du sie erklären könntest.' },
  { id: 'five-words', cat: 'wissen', icon: '🔤', title: 'Five Words', min: 10, easy: true,
    text: 'Lern fünf Vokabeln in einer Sprache deiner Wahl – und sag sie am Abend noch mal auf.' },
  { id: 'doc-short', cat: 'wissen', icon: '🎬', title: 'Mini-Doku', min: 15, easy: true,
    text: 'Schau dir ein kurzes Erklärvideo oder eine Mini-Doku zu einem Thema an, von dem du keine Ahnung hast.' },
  { id: 'news-five', cat: 'wissen', icon: '📰', title: 'Five-Minute News', min: 5, easy: true,
    text: 'Lies fünf Minuten seriöse Nachrichten. Merk dir eine Sache, die du vorher nicht wusstest.' },
  { id: 'read-ten', cat: 'wissen', icon: '📖', title: 'Ten Pages', min: 15, easy: true, tags: ['lesen'],
    text: 'Zehn Seiten lesen. Buch, E-Book, Comic – alles zählt, solange es keine Social Media ist.' },
  { id: 'map-game', cat: 'wissen', icon: '🗺️', title: 'Map Master', min: 10, easy: true,
    text: 'Spiel zehn Minuten ein Länder- oder Flaggen-Quiz. Wie viele Hauptstädte kennst du?' },
  { id: 'how-made', cat: 'wissen', icon: '⚙️', title: 'How It’s Made', min: 10, easy: true,
    text: 'Nimm einen Gegenstand neben dir und finde heraus, wie er hergestellt wird.' },
  { id: 'mental-math', cat: 'wissen', icon: '🧮', title: 'Brain Gym', min: 5, easy: true,
    text: 'Fünf Minuten Kopfrechnen, Sudoku oder Logikrätsel. Training fürs Gehirn.' },
  { id: 'fact-share', cat: 'wissen', icon: '💡', title: 'Fun Fact', min: 5, easy: true,
    text: 'Finde einen verrückten Fakt, den du noch nicht kanntest – und erzähl ihn heute jemandem.' },
  { id: 'podcast-ep', cat: 'wissen', icon: '🎙️', title: 'Smart Ears', min: 20, easy: true, tags: ['lesen'],
    text: 'Hör eine Folge Wissens-Podcast – beim Aufräumen, Kochen oder Spazieren.' },
  { id: 'history-day', cat: 'wissen', icon: '📜', title: 'On This Day', min: 5, easy: true,
    text: 'Was ist heute vor genau 100 Jahren passiert? Such es raus.' },

  // ---------- Immer machbar: Soziales ----------
  { id: 'compliment-text', cat: 'soziales', icon: '💌', title: 'Compliment Drop', min: 3, easy: true,
    text: 'Schick jemandem ein ehrliches Kompliment. Einfach so, ohne Anlass.' },
  { id: 'meme-share', cat: 'soziales', icon: '😂', title: 'Meme Delivery', min: 3, easy: true,
    text: 'Schick jemandem ein Meme oder Video, bei dem du an die Person denken musstest.' },
  { id: 'old-chat', cat: 'soziales', icon: '🔙', title: 'Old Chat', min: 5, easy: true, tags: ['freunde'],
    text: 'Scroll in deinen Chats nach unten und schreib jemandem, mit dem du ewig nicht geschrieben hast.' },
  { id: 'voice-note', cat: 'soziales', icon: '🎤', title: 'Voice Note', min: 5, easy: true,
    text: 'Schick statt einer Textnachricht mal eine Sprachnachricht. Klingt gleich viel persönlicher.' },
  { id: 'ask-how', cat: 'soziales', icon: '🫶', title: 'Really Asking', min: 5, easy: true,
    text: 'Frag jemanden „Wie geht’s dir wirklich?“ – und hör dir die Antwort richtig an.' },
  { id: 'family-hi', cat: 'soziales', icon: '🏡', title: 'Family Ping', min: 5, easy: true,
    text: 'Melde dich kurz bei jemandem aus deiner Familie. Ein Foto vom Tag reicht schon.' },
  { id: 'thank-someone', cat: 'soziales', icon: '🙌', title: 'Say Thanks', min: 3, easy: true,
    text: 'Bedank dich bei jemandem für etwas, das schon länger her ist. Die Person freut sich garantiert.' },
  { id: 'plan-meet', cat: 'soziales', icon: '📅', title: 'Make a Plan', min: 5, easy: true, tags: ['freunde'],
    text: 'Schlag jemandem ein konkretes Treffen vor – mit Tag und Uhrzeit, nicht nur „mal wieder“.' },
  { id: 'kind-act', cat: 'soziales', icon: '🌻', title: 'Tiny Kindness', min: 5, easy: true,
    text: 'Mach heute eine winzige nette Sache: Tür aufhalten, jemandem helfen, ein Lächeln an der Kasse.' },
  { id: 'react-friends', cat: 'soziales', icon: '🦘', title: 'Kora Crew', min: 3, easy: true,
    text: 'Reagier im Freunde-Tab auf die Tagesfotos der anderen – oder teil selbst eins.' },
  { id: 'story-share', cat: 'soziales', icon: '📸', title: 'Photo of the Day', min: 3, easy: true,
    text: 'Schick jemandem ein Foto von etwas Schönem, das du heute gesehen hast.' },
  { id: 'listen-call', cat: 'soziales', icon: '☎️', title: 'Ten-Minute Call', min: 10, tags: ['freunde'],
    text: 'Telefonier zehn Minuten mit jemandem. Wer zuerst „Na?“ sagt, hat verloren.' },
];

// ---------- Persönliche Angebote (kommen nur bei der jeweiligen Person, etwas häufiger) ----------
export const PROFILE_OFFERS = {
  jesse: [
    { id: 'j-riff', cat: 'leben', icon: '🎸', title: 'Riff of the Day', min: 10, tags: ['musik'],
      text: 'Lerne ein einziges kurzes Riff – zehn Minuten, bis es ohne Hinschauen sitzt.' },
    { id: 'j-piano', cat: 'leben', icon: '🎹', title: 'Piano Minutes', min: 15, tags: ['musik'],
      text: 'Fünfzehn Minuten Klavier: erst Fingerübung, dann was, das Spaß macht.' },
    { id: 'j-hook', cat: 'wissen', icon: '📱', title: 'Hook Hunter', min: 10, easy: true,
      text: 'Schau dir fünf TikToks an, die richtig gut laufen, und schreib auf, was in den ersten 2 Sekunden passiert.' },
    { id: 'j-draft', cat: 'struktur', icon: '🎬', title: 'Draft It', min: 15,
      text: 'Nimm einen TikTok-Entwurf auf. Muss nicht perfekt sein – Hauptsache, er existiert.' },
    { id: 'j-hanna', cat: 'soziales', icon: '💛', title: 'Hanna Moment', min: 5, easy: true,
      text: 'Schreib Hanna, was du heute an ihr besonders magst. Konkret, nicht nur „alles“.' },
    { id: 'j-kora', cat: 'wissen', icon: '🛠️', title: 'Kora-Idee', min: 5, easy: true,
      text: 'Schreib eine neue Idee für Kora auf. Ich warte schon gespannt 👀',
      input: { label: 'Deine Idee für Kora:', placeholder: 'Kora sollte …', rows: 3 } },
  ],
  hanna: [
    { id: 'h-selfcare', cat: 'leben', icon: '🛁', title: 'Spa Evening', min: 20, easy: true,
      text: 'Gönn dir heute Abend 20 Minuten Wellness: Maske, Tee, Lieblingsplaylist. Du hast es verdient 🌸' },
    { id: 'h-jesse', cat: 'soziales', icon: '🦘', title: 'Quokka Love', min: 3, easy: true,
      text: 'Schick Jesse ein Foto von deinem Tag – mit Quokka-Lächeln natürlich.' },
    { id: 'h-flowers', cat: 'struktur', icon: '💐', title: 'Pretty Corner', min: 10, easy: true,
      text: 'Mach eine Ecke deiner Wohnung extra hübsch: dekorieren, Kerze, Kissen zurechtzupfen.' },
    { id: 'h-dance', cat: 'sport', icon: '💃', title: 'Kitchen Disco', min: 8, easy: true,
      text: 'Drei Lieblingslieder an und durch die Küche tanzen. Bonus, wenn Jesse mitmacht.' },
    { id: 'h-wish', cat: 'leben', icon: '🌟', title: 'Wish List', min: 5, easy: true,
      text: 'Schreib drei kleine Dinge auf, auf die du dich diesen Monat freust.',
      input: { label: 'Darauf freust du dich diesen Monat:', placeholder: '1. …\n2. …\n3. …', rows: 4 } },
    { id: 'h-friend', cat: 'soziales', icon: '👭', title: 'Girl Talk', min: 10, easy: true,
      text: 'Ruf eine Freundin an oder schick ihr eine lange Sprachnachricht. Tratsch ausdrücklich erlaubt.' },
  ],
  laurin: [
    { id: 'l-five-sketch', cat: 'leben', icon: '✏️', title: 'Five Sketches', min: 15, tags: ['kreativ'],
      text: 'Fünf Skizzen, je drei Minuten. Gegenstände, die gerade vor dir liegen.' },
    { id: 'l-hands', cat: 'leben', icon: '✋', title: 'Hand Study', min: 10, tags: ['kreativ'],
      text: 'Zeichne deine eigene Hand. Dreimal, in drei Haltungen. Hände sind die Königsdisziplin.' },
    { id: 'l-think', cat: 'wissen', icon: '🗿', title: 'Big Question', min: 10, easy: true,
      text: 'Lies über eine philosophische Frage nach (Freier Wille? Schiff des Theseus?) und bilde dir eine Meinung.' },
    { id: 'l-flat', cat: 'struktur', icon: '🏠', title: 'Own Place', min: 10,
      text: 'Eigene Wohnung, eigene Regeln: Mach zehn Minuten die Stelle schöner, die dich am meisten nervt.' },
    { id: 'l-design', cat: 'wissen', icon: '🎨', title: 'Design Eye', min: 10, easy: true,
      text: 'Such dir ein Plakat, Logo oder eine Verpackung und überleg: Was ist gut, was würdest du ändern?' },
    { id: 'l-bro', cat: 'soziales', icon: '👬', title: 'Brother Check', min: 3, easy: true,
      text: 'Schick Jesse irgendwas. Ein Meme, eine Skizze, ein „na?“. Brüder-Pflicht.' },
  ],
  uli: [
    { id: 'u-dino', cat: 'wissen', icon: '🦕', title: 'Dino of the Day', min: 10, easy: true,
      text: 'Such dir einen Dino, den du noch nicht kennst, und lern drei Fakten über ihn.' },
    { id: 'u-ba-ten', cat: 'wissen', icon: '📄', title: 'Ten Minutes BA', min: 10,
      text: 'Nur zehn Minuten an der Bachelorarbeit. Eine Überschrift zählt auch. Sie existiert ja sonst nicht.' },
    { id: 'u-gritt', cat: 'soziales', icon: '☕', title: 'Gritt-Update', min: 5, easy: true,
      text: 'Schick Gritt kurz eine Nachricht, wie dein Tag war. Mütter lieben das.' },
    { id: 'u-after-work', cat: 'leben', icon: '🧙', title: 'After-Zauberküche', min: 15, easy: true,
      text: 'Nach der Schicht: 15 Minuten nur für dich. Kein Handy, keine Küche, nur Ruhe.' },
    { id: 'u-bass', cat: 'leben', icon: '🎸', title: 'Bass Groove', min: 15, tags: ['musik'],
      text: 'Fünfzehn Minuten Bass – eine einzige Basslinie, bis sie groovt.' },
    { id: 'u-socks', cat: 'struktur', icon: '🧦', title: 'Sock Order', min: 5, easy: true,
      text: 'Sockenschublade sortieren. Einzelne Socken: Gnadenfrist bis Sonntag.' },
  ],
  charly: [
    { id: 'c-fold', cat: 'leben', icon: '🕊️', title: 'Paper Fold', min: 10, tags: ['kreativ'], easy: true,
      text: 'Falte irgendwas aus einem Blatt Papier. Kranich, Frosch, Boot – du entscheidest.' },
    { id: 'c-learn', cat: 'wissen', icon: '📚', title: 'Abi Sprint', min: 20,
      text: '20 Minuten konzentriert lernen für ein Abi-Fach. Danach fünf Minuten Pause – Pflicht.' },
    { id: 'c-cards', cat: 'wissen', icon: '🗂️', title: 'Flash Cards', min: 10, easy: true,
      text: 'Schreib zehn Karteikarten zu einem Thema, das in der nächsten Klausur dran ist.' },
    { id: 'c-uli', cat: 'soziales', icon: '💛', title: 'Uli Surprise', min: 5, easy: true,
      text: 'Schick Uli eine kleine Überraschung: ein Foto, ein Dino-Meme, ein „du bist toll“.' },
    { id: 'c-desk', cat: 'struktur', icon: '🖊️', title: 'Study Space', min: 10, easy: true,
      text: 'Mach deinen Lernplatz fertig für morgen: Stifte, Unterlagen, Wasserflasche.' },
    { id: 'c-flip', cat: 'sport', icon: '🤸', title: 'Flip Prep', min: 10,
      text: 'Zehn Minuten Sprungkraft und Rumpf: Hocksprünge, Sit-ups, Brücke. Der Backflip kommt!' },
  ],
  rebecca: [
    { id: 'r-test', cat: 'struktur', icon: '🎛️', title: 'Test Stream', min: 15,
      text: 'Starte einen privaten Test-Stream oder eine Aufnahme: Ton, Bild, Szenen checken. Niemand guckt zu.' },
    { id: 'r-clip', cat: 'soziales', icon: '✂️', title: 'Clip Drop', min: 15, tags: ['gaming'],
      text: 'Schneid einen kurzen Clip – alter Stream, neues Spiel, egal – und poste ihn.' },
    { id: 'r-scout', cat: 'wissen', icon: '👀', title: 'Scout Mode', min: 10, easy: true,
      text: 'Schau zehn Minuten bei einer kleinen Streamerin rein und notier dir eine Sache, die du klauen würdest.' },
    { id: 'r-glam', cat: 'leben', icon: '💄', title: 'Glam Session', min: 15, easy: true,
      text: 'Ein Look nur für dich. Nicht für einen Anlass – einfach, weil du es kannst.' },
    { id: 'r-hype', cat: 'soziales', icon: '💬', title: 'Raid the Group', min: 3, easy: true,
      text: 'Schreib in die Gruppe, wann du das nächste Mal live gehst. Öffentlich gesagt = halb gemacht.' },
  ],
  henna: [
    { id: 'hn-sketch', cat: 'leben', icon: '✏️', title: 'Street Sketch', min: 15, tags: ['kreativ'],
      text: 'Zeichne irgendwas Amerikanisches: Hydrant, Diner-Schild, Pickup. Fünfzehn Minuten, fertig.' },
    { id: 'hn-craft', cat: 'leben', icon: '✂️', title: 'Tiny Craft', min: 15, tags: ['kreativ'], easy: true,
      text: 'Bastel was Kleines: Lesezeichen, Mini-Karte, Sticker aus Fotos.' },
    { id: 'hn-car', cat: 'struktur', icon: '🚗', title: 'Car Admin', min: 10,
      text: 'Zehn Minuten nur fürs Auto: Inserat auffrischen, Nachrichten beantworten, Unterlagen sortieren.' },
    { id: 'hn-berlin', cat: 'soziales', icon: '🐻', title: 'Berlin Call', min: 10, easy: true,
      text: 'Ruf jemanden in Berlin an. Zeitverschiebung beachten – niemand will um 4 Uhr geweckt werden.' },
    { id: 'hn-laurin', cat: 'soziales', icon: '📲', title: 'Laurin Update', min: 3, easy: true,
      text: 'Schick Laurin ein kurzes Update zum Auto. Oder einfach ein Foto von irgendwas, das er vermisst.' },
  ],
  maggie: [
    { id: 'm-skin', cat: 'leben', icon: '🧴', title: 'Skin Ritual', min: 10, easy: true,
      text: 'Komplettes Skincare-Programm. Langsam, mit Musik. Das ist Selfcare, nicht Eitelkeit.' },
    { id: 'm-walk', cat: 'sport', icon: '🎧', title: 'Hot Girl Walk', min: 30,
      text: 'Dreißig Minuten laufen, Kopfhörer rein, Haltung gerade. Gedanken nur an dich und deine Ziele.' },
    { id: 'm-reset', cat: 'struktur', icon: '🕯️', title: 'Room Reset', min: 15,
      text: 'Fünfzehn Minuten: Zimmer aufräumen, Kerze an. Ein schöner Raum, ein klarer Kopf.' },
    { id: 'm-friend', cat: 'soziales', icon: '🥂', title: 'Plan Something', min: 5, easy: true,
      text: 'Schreib einer Freundin und mach was fest. Kein „wir müssen mal“ – ein echtes Datum.' },
  ],
  alina: [
    { id: 'a-wall', cat: 'sport', icon: '🏐', title: 'Wall Touches', min: 10,
      text: 'Zehn Minuten pritschen gegen die Wand. Zähl, wie viele du am Stück schaffst.',
      count: { label: 'Wie viele hast du am Stück geschafft?', unit: 'Pässe', max: 999 } },
    { id: 'a-jump', cat: 'sport', icon: '🦘', title: 'Jump Power', min: 8,
      text: 'Sprungkraft: 3 × 10 Hocksprünge, 3 × 15 Wadenheben. Für den Sprungaufschlag!' },
    { id: 'a-learn', cat: 'wissen', icon: '📚', title: 'Abi Sprint', min: 20,
      text: '20 Minuten konzentriert lernen für ein Abi-Fach. Danach fünf Minuten Pause – Pflicht.' },
    { id: 'a-watch', cat: 'wissen', icon: '📺', title: 'Pro Watch', min: 10, easy: true,
      text: 'Schau zehn Minuten Profi-Volleyball und achte nur auf eine Position. Was macht sie anders?' },
    { id: 'a-team', cat: 'soziales', icon: '🤝', title: 'Team Spirit', min: 3, easy: true,
      text: 'Schreib in die Teamgruppe oder einer Mitspielerin was Nettes übers letzte Training.' },
    { id: 'a-recover', cat: 'leben', icon: '🧊', title: 'Recovery', min: 10, easy: true,
      text: 'Zehn Minuten Regeneration: Beine hoch, dehnen, viel trinken. Profis machen das auch.' },
  ],
};
// Unterkategorien je Angebot (ergänzt die Oberbegriffe in tags)
const SUB_TAGS = {
  'kreativ.zeichnen': ['blind-sketch', 'doodle', 'l-five-sketch', 'l-hands', 'hn-sketch', 'level-design'],
  'kreativ.basteln': ['c-fold', 'hn-craft'],
  'kreativ.foto': ['photo-hunt', 'story-share', 'photo-clean'],
  'kreativ.schreiben': ['three-good', 'brain-dump', 'j-hook', 'j-draft', 'j-kora'],
  'musik.gitarre': ['practice', 'j-riff', 'u-bass'],
  'musik.klavier': ['practice', 'j-piano'],
  'musik.singen': ['song-learn', 'talent-test'],
  'musik.hoeren': ['nice-music', 'dance-break', 'song-learn'],
  'musik.produzieren': ['talent-test', 'j-hook'],
  'sport.laufen': ['into-the-wild', 'comeback', 'step-goal', 'stair-master', 'stairs-only'],
  'sport.kraft': ['push-limit', 'plank-duel', 'seven-storm', 'squat-ladder', 'burpee-ten', 'core-five', 'wall-sit', 'plank-30', 'squat-20', 'glute-bridge', 'wall-push', 'ten-ten', 'gaming-reps'],
  'sport.yoga': ['stretch', 'yoga-flow', 'mobility', 'hip-opener', 'stretch-bed', 'neck-shoulder', 'toe-touch', 'balance'],
  'sport.tanzen': ['dance-break', 'game-dance'],
  'sport.rad': ['into-the-wild', 'evening-walk'],
  'sport.ballsport': ['jump-rope', 'jumping-jacks', 'calf-raise'],
  'sport.kampf': ['shadow-box', 'burpee-ten'],
  'lesen.buecher': ['chapter-one', 'read-ten'],
  'lesen.podcasts': ['podcast-walk', 'podcast-ep'],
  'lesen.sprachen': ['new-word', 'five-words'],
  'lesen.wissen': ['brain-snack', 'wiki-hole', 'explain-it', 'doc-short', 'how-made', 'map-game', 'history-day', 'fact-share', 'mental-math'],
  'lesen.news': ['news-five'],
  'kochen.kochen': ['chefs-special', 'new-recipe', 'proper-meal', 'fridge-check', 'shopping-list'],
  'kochen.backen': ['chefs-special', 'new-recipe'],
  'kochen.gesund': ['vitamin', 'veggie-plus', 'water-first', 'hydration', 'proper-meal'],
  'natur.spazieren': ['sunlight', 'mini-walk', 'evening-walk', 'walk-call', 'podcast-walk'],
  'natur.wandern': ['into-the-wild', 'step-goal'],
  'natur.pflanzen': ['plant-care', 'h-flowers'],
  'natur.himmel': ['sky-watch'],
  'natur.tiere': ['photo-hunt', 'sunlight'],
  'achtsam.atmen': ['reset', 'body-scan'],
  'achtsam.journal': ['three-good', 'brain-dump'],
  'achtsam.rituale': ['tea-ritual', 'cozy-corner', 'early-night', 'screen-free-morning'],
  'achtsam.selfcare': ['skin-care', 'h-selfcare', 'compliment-self', 'favorite-thing'],
  'achtsam.offline': ['offline-hour', 'screen-free-morning', 'eyes-break', 'gaming-detox'],
  'gaming.games': ['level-design', 'gaming-reps', 'gaming-detox', 'game-dance'],
  'gaming.stream': ['r-clip'],
  'gaming.content': ['r-clip', 'j-hook', 'meme-share'],
  'gaming.ordnung': ['digital-clean', 'app-purge', 'photo-clean', 'inbox-zero'],
  'freunde.treffen': ['plan-meet', 'say-hi'],
  'freunde.telefon': ['friend-call', 'listen-call', 'walk-call', 'voice-note'],
  'freunde.familie': ['family-hi'],
  'freunde.nett': ['compliment-text', 'kind-act', 'thank-someone', 'gratitude-text', 'ask-how'],
};
// Sport-Angebote passen zum neuen Oberbegriff „Sport & Bewegung“
for (const o of OFFERS) if (o.cat === 'sport') o.tags = [...new Set([...(o.tags || []), 'sport'])];

const PROFILE_IDS = new Set(Object.values(PROFILE_OFFERS).flat().map((o) => o.id));
const ownOffers = (state) => PROFILE_OFFERS[(state.name || '').trim().toLowerCase()] || [];

// ---------- Automatische Balance ----------
// Punkte ergeben sich aus Dauer und Anstrengung – nicht von Hand gesetzt.
// Kurve wächst langsamer als die Zeit (lange Angebote sollen nicht das ganze Tagesziel abräumen):
//   5 min ≈ 15 P · 10 min ≈ 20 · 15 min ≈ 25 · 20 min ≈ 30 · 30 min ≈ 40 · max 60
// effort: >1 = anstrengend (z. B. HIIT), <1 = eher passiv (z. B. Offline Hour)
// easy-Angebote: ×0,9 · "Ganzer Tag" (min: null) zählt wie 12 Minuten
// Damit liegt ein Daily Offer bei ~15–40 % des Standard-Tagesziels (100 P).
const round5 = (n) => Math.round(n / 5) * 5;
export function balancePoints(o) {
  const minutes = o.min ?? 12;
  const effort = (o.effort ?? 1) * (o.easy ? 0.9 : 1);
  return Math.min(60, Math.max(15, round5((8 + 2.2 * minutes ** 0.8) * effort)));
}
for (const o of [...OFFERS, ...Object.values(PROFILE_OFFERS).flat()]) o.points = balancePoints(o);

const ALL = [...OFFERS, ...Object.values(PROFILE_OFFERS).flat()];
for (const [tag, ids] of Object.entries(SUB_TAGS))
  for (const id of ids) {
    const o = ALL.find((x) => x.id === id);
    if (o) o.tags = [...new Set([...(o.tags || []), tag.split('.')[0], tag])];
  }
export const offerById = (id) => ALL.find((o) => o.id === id);

// ---------- Fester Zufall pro Tag ----------

function seedFrom(str) {
  let h = 1779033703;
  for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 3432918353);
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return dayKey(d);
}

// Wie viele Tage ist die Quest her? (Infinity = in den letzten 14 Tagen nie)
function daysSinceTask(state, taskId) {
  let latest = 0;
  for (const e of state.entries) if (e.task === taskId && e.t > latest) latest = e.t;
  return latest ? Math.floor((Date.now() - latest) / 864e5) : Infinity;
}

// Seit wie vielen Tagen gibt es Einträge?
function usageDays(state) {
  const first = Object.keys(state.history).sort()[0];
  if (!first) return 0;
  return Math.round((new Date(dayKey()) - new Date(first)) / 864e5);
}

function catPointsLastWeek(state, cat) {
  let sum = 0;
  for (let i = 0; i < 7; i++) sum += state.history[daysAgo(i)]?.[cat] || 0;
  return sum;
}

// Bewertet ein Angebot und liefert gleich Koras Begründung mit
function score(state, offer, recent) {
  const interests = state.interests || [];
  const log = state.offerLog?.[offer.id] || { a: 0, d: 0 };
  const feeling = state.moodLog?.[dayKey()];
  let s = 1;
  let why = '';

  if (PROFILE_IDS.has(offer.id)) {
    s *= 4; // persönliche Angebote kommen öfter (≈ jeden zweiten Tag eins)
    why = 'Extra für dich';
  }
  const subMatch = (offer.tags || []).find((t) => t.includes('.') && interests.includes(t));
  const match = subMatch || (offer.tags || []).find((t) => !t.includes('.') && interests.includes(t));
  if (match) {
    s *= subMatch ? 5 : 3.5;
    why = `Weil du ${interestLabel(match)} magst`;
  }

  // "Aufgeschoben" / "vernachlässigt" erst, wenn du die App schon eine Weile nutzt
  const usage = usageDays(state);
  if (offer.task && usage >= 5) {
    const since = Math.min(daysSinceTask(state, offer.task), usage);
    if (since >= 5) {
      s *= 2.5;
      why = since >= 14 ? 'Seit über zwei Wochen liegen geblieben' : `Seit ${since} Tagen aufgeschoben`;
    }
  }

  const weekPts = catPointsLastWeek(state, offer.cat);
  if (weekPts < 40 && usage >= 3) {
    s *= 1.6;
    if (!why) why = weekPts === 0 ? `Diese Woche noch nichts in ${categories.find((c) => c.id === offer.cat).short}` : '';
  }

  // Aus deinen Entscheidungen lernen
  s *= (1 + Math.min(log.a, 5) * 0.35) / (1 + Math.min(log.d, 5) * 0.45);
  if (!why && log.a >= 2) why = `Hast du schon ${log.a}× angenommen`;

  if ((feeling === 'muede' || feeling === 'schlecht') && !offer.easy) s *= 0.25;
  if (feeling === 'super' && offer.min >= 15) s *= 1.4;

  if (recent.has(offer.id)) s *= 0.08; // nicht dasselbe wie gestern
  return { s, why };
}

// Ids der Angebote der letzten Tage (damit es abwechslungsreich bleibt)
function recentIds(state) {
  return new Set(state.offerHistory?.flatMap((h) => h.ids) || []);
}

export const OFFERS_PER_DAY = 3;

export function generateOffers(state, exclude = []) {
  const rnd = seedFrom(`${dayKey()}|${state.name}|${state.offers?.rerolled ? 'r' : ''}`);
  const recent = recentIds(state);
  const all = [...OFFERS, ...ownOffers(state)];
  // Drei Kategorien pro Tag (von fünf) – vernachlässigte kommen öfter dran
  const usage = usageDays(state);
  const cats = categories
    .filter((c) => all.some((o) => o.cat === c.id))
    .map((c) => ({ c, w: rnd() * (usage >= 3 && catPointsLastWeek(state, c.id) < 40 ? 1.7 : 1) }))
    .sort((a, b) => b.w - a.w)
    .slice(0, OFFERS_PER_DAY)
    .map((x) => x.c);
  return cats.map((c) => {
    const pool = all.filter((o) => o.cat === c.id && !exclude.includes(o.id)).map((o) => ({ o, ...score(state, o, recent) }));
    const total = pool.reduce((a, p) => a + p.s, 0);
    let r = rnd() * total;
    const chosen = pool.find((p) => (r -= p.s) <= 0) || pool[pool.length - 1];
    return { id: chosen.o.id, status: 'open', why: chosen.why };
  });
}

// Sorgt dafür, dass es für heute Angebote gibt
export function ensureOffers(state) {
  if (state.offers?.day === dayKey()) return false;
  // Gestrige Angebote merken (für Abwechslung, max. 3 Tage)
  if (state.offers?.items) {
    state.offerHistory = [{ day: state.offers.day, ids: state.offers.items.map((i) => i.id) }, ...(state.offerHistory || [])].slice(0, 3);
  }
  state.offerCount = (state.offerCount || 0) + 1;
  state.offers = { day: dayKey(), number: state.offerCount, revealed: false, rerolled: false, items: [] };
  state.offers.items = generateOffers(state);
  return true;
}

export function logDecision(state, id, kind) {
  state.offerLog ||= {};
  const l = (state.offerLog[id] ||= { a: 0, d: 0 });
  l[kind] += 1;
}
