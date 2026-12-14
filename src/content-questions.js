// Frage des Tages – Kora will dich kennenlernen.
//
// tier: 0 = ab Tag 1 · 1 = ab 5 aktiven Tagen · 2 = ab 15 aktiven Tagen (persönlicher)
// options: l = Antwort-Knopf · r = Koras Reaktion · m = Koras Gesicht (optional)
//          v = was sich Kora merkt (für spätere Sprüche, siehe MEMORY in content.js)
// key: unter welchem Namen die Antwort gemerkt wird
export const QUESTIONS = [
  // ---------- Leicht & lustig (tier 0) ----------
  { id: 'q-food', tier: 0, key: 'food', text: 'Wenn du nur noch ein Essen für immer essen dürftest – welches?', options: [
    { l: '🍕 Pizza', v: 'Pizza', r: 'Pizza! Gute Wahl – die geht kalt, warm und um 3 Uhr nachts 🍕' },
    { l: '🍝 Pasta', v: 'Pasta', r: 'Pasta-Mensch! Ich wusste, dass wir uns verstehen 🍝' },
    { l: '🍣 Sushi', v: 'Sushi', r: 'Fancy! Ich hab mal versucht, Stäbchen zu halten. Hat nicht geklappt 🥢' },
    { l: '🍔 Burger', v: 'Burger', r: 'Burger für immer – ehrlich und lecker 🍔' },
  ] },
  { id: 'q-season', tier: 0, key: 'season', text: 'Welche Jahreszeit ist deine?', options: [
    { l: '🌸 Frühling', v: 'Frühling', r: 'Alles blüht, alles startet neu – das passt zu dir 🌸' },
    { l: '☀️ Sommer', v: 'Sommer', r: 'Sonne, Eis, lange Abende … ich bin dabei! ☀️' },
    { l: '🍂 Herbst', v: 'Herbst', r: 'Kuschelpulli und Tee? Ein Herbst-Mensch mit Stil 🍂' },
    { l: '❄️ Winter', v: 'Winter', r: 'Winter! Mehr Grund für Decken und Kakao ❄️' },
  ] },
  { id: 'q-morning', tier: 0, key: 'chronotype', text: 'Bist du eher Frühaufsteher oder Nachteule?', options: [
    { l: '🌅 Frühaufsteher', v: 'Frühaufsteher', r: 'Respekt! Ich bin morgens noch ein Kartoffel-Quokka 🥔' },
    { l: '🦉 Nachteule', v: 'Nachteule', r: 'Nachteulen-Gang! Die besten Gedanken kommen eh nachts 🦉' },
    { l: '🤷 Je nach Tag', v: 'je nach Tag', r: 'Flexibel – auch eine Superkraft 😄' },
  ] },
  { id: 'q-drink', tier: 0, key: 'drink', text: 'Kaffee, Tee oder was ganz anderes?', options: [
    { l: '☕ Kaffee', v: 'Kaffee', r: 'Kaffee-Power! Ohne geht morgens gar nichts, oder? ☕' },
    { l: '🍵 Tee', v: 'Tee', r: 'Tee-Mensch! Gemütlich und weise 🍵' },
    { l: '🥤 Was anderes', v: 'was Kaltes', r: 'Hauptsache, du trinkst genug! Ich behalte das im Blick 💧' },
  ] },
  { id: 'q-animal', tier: 0, key: 'animal', text: 'Welches Tier wärst du gern (außer einem Quokka natürlich)?', options: [
    { l: '🐱 Katze', v: 'Katze', r: 'Den ganzen Tag schlafen und trotzdem geliebt werden – clever 🐱' },
    { l: '🐬 Delfin', v: 'Delfin', r: 'Schlau und verspielt – passt! 🐬' },
    { l: '🦅 Adler', v: 'Adler', r: 'Fliegen! Ich bin ein bisschen neidisch 🦅' },
    { l: '🦥 Faultier', v: 'Faultier', r: 'Haha, ein Mensch mit Prioritäten 🦥' },
  ] },
  { id: 'q-superpower', tier: 0, key: 'power', text: 'Welche Superkraft hättest du am liebsten?', options: [
    { l: '🫥 Unsichtbar', v: 'Unsichtbarkeit', r: 'Ich würde unsichtbar Snacks klauen. Nur so als Idee 🍪' },
    { l: '⏸️ Zeit anhalten', v: 'Zeit anhalten', r: 'Dann hättest du immer genug Zeit für alle Quests 😏' },
    { l: '🌀 Teleportieren', v: 'Teleportieren', r: 'Morgens noch 5 Minuten länger schlafen – dank Teleport!' },
    { l: '🧠 Gedanken lesen', v: 'Gedanken lesen', r: 'Uh! Dann wüsstest du, dass ich gerade an Beeren denke 🍓' },
  ] },
  { id: 'q-weekend', tier: 0, text: 'Dein perfekter Sonntag?', options: [
    { l: '🛋️ Couch & Serien', r: 'Couch-Tage sind heilig. Ich bring die Decke mit 🛋️' },
    { l: '🌳 Raus in die Natur', r: 'Frische Luft! Ich hüpfe mit 🌳' },
    { l: '👯 Mit Freunden', r: 'Die besten Sonntage sind die mit Leuten, die man mag 💛' },
    { l: '🍳 Lange frühstücken', r: 'Brunch bis mittags – ein Traum 🥞' },
  ] },
  { id: 'q-music', tier: 0, key: 'music', text: 'Was läuft bei dir gerade am meisten?', options: [
    { l: '🎤 Pop', v: 'Pop', r: 'Ohrwürmer, die man nicht mehr loswird – ich liebe es 🎤' },
    { l: '🎧 Rap / Hip-Hop', v: 'Rap', r: 'Ich hab versucht zu rappen. Kora MC … wir arbeiten dran 🎧' },
    { l: '🎸 Rock / Indie', v: 'Rock & Indie', r: 'Gitarren! Ich nicke im Takt mit 🤘' },
    { l: '🎹 Alles Mögliche', v: 'alles Mögliche', r: 'Musik-Allesfresser! Bester Typ 🎶' },
  ] },
  { id: 'q-movie', tier: 0, text: 'Welches Genre schaust du am liebsten?', options: [
    { l: '😂 Komödie', r: 'Lachen ist gesund – sagt sogar die Wissenschaft 😂' },
    { l: '😱 Horror', r: 'Mutig! Ich schau sowas nur hinter einem Kissen 🙈' },
    { l: '💕 Romantik', r: 'Awww. Ich weine bei sowas immer 🥹' },
    { l: '🚀 Action / Sci-Fi', r: 'Explosionen und Raumschiffe – yes! 🚀' },
  ] },
  { id: 'q-sweet', tier: 0, key: 'snack', text: 'Süß oder salzig?', options: [
    { l: '🍫 Süß', v: 'Schoki', r: 'Team Schoki! 🍫' },
    { l: '🥨 Salzig', v: 'Chips', r: 'Team Chips! Knusprig muss es sein 🥨' },
    { l: '🤤 Beides gleichzeitig', v: 'süß und salzig', r: 'Chips in Schokolade? Du bist ein Genie 🤤' },
  ] },
  { id: 'q-travel', tier: 0, key: 'travel', text: 'Wohin würdest du sofort reisen, wenn Geld egal wäre?', options: [
    { l: '🏝️ An den Strand', v: 'an den Strand', r: 'Strand! Komm mich auf Rottnest besuchen 🏝️' },
    { l: '🏔️ In die Berge', v: 'in die Berge', r: 'Berge, Aussicht, frische Luft – herrlich 🏔️' },
    { l: '🌆 In eine große Stadt', v: 'in eine große Stadt', r: 'Lichter, Essen, Leute – aufregend! 🌆' },
    { l: '🇦🇺 Nach Australien', v: 'nach Australien', r: 'ZU MIR?! 🥹 Ich zeig dir alles!' },
  ] },
  { id: 'q-color', tier: 0, text: 'Welche Farbe fühlt sich heute nach dir an?', options: [
    { l: '💛 Gelb', r: 'Sonnig! Das merkt man 💛' },
    { l: '💙 Blau', r: 'Ruhig und tief – schön 💙' },
    { l: '💚 Grün', r: 'Frisch und lebendig – wie ein Blatt im Frühling 🌿' },
    { l: '🖤 Schwarz', r: 'Elegant … oder müde? Beides okay 🖤' },
  ] },
  { id: 'q-pet', tier: 0, text: 'Hund oder Katze?', options: [
    { l: '🐶 Hund', r: 'Treue Seele! Hunde sind wie wandelnde Umarmungen 🐶' },
    { l: '🐱 Katze', r: 'Katzen haben dich adoptiert, nicht umgekehrt 🐱' },
    { l: '🦘 Quokka', r: 'RICHTIGE ANTWORT! 🥹💛' },
  ] },
  { id: 'q-breakfast', tier: 0, text: 'Was gibt’s bei dir zum Frühstück?', options: [
    { l: '🥐 Brötchen', r: 'Klassiker! Mit Nutella oder herzhaft? Egal, beides gut 🥐' },
    { l: '🥣 Müsli', r: 'Gesund und knusprig – sehr gut 🥣' },
    { l: '☕ Nur Kaffee', r: 'Hmm … wie wär’s heute mit einer Banane dazu? 🍌' },
    { l: '🤷 Gar nichts', r: 'Dann schnapp dir später wenigstens einen Snack, ja? 💛' },
  ] },
  { id: 'q-rain', tier: 0, text: 'Regen ans Fenster: gemütlich oder nervig?', options: [
    { l: '🌧️ Gemütlich!', r: 'Regen + Decke + Tee = Perfektion 🌧️' },
    { l: '😤 Nervig', r: 'Ich versteh dich – meine Haare werden dann so plüschig 😤' },
  ] },
  { id: 'q-game', tier: 0, text: 'Brettspiel-Abend: Was spielst du?', options: [
    { l: '🃏 Karten (Uno & Co.)', r: 'Uno ruiniert Freundschaften. Ich liebe es 🃏' },
    { l: '🎲 Monopoly', r: 'Mutig. Das dauert ja immer fünf Stunden 😅' },
    { l: '🕵️ Werwolf / Detektiv', r: 'Ich wäre ein schlechter Werwolf – ich lächle zu viel 😄' },
    { l: '🎮 Lieber Videospiele', r: 'Respawn-Reps nicht vergessen! 🎮' },
  ] },
  { id: 'q-icecream', tier: 0, key: 'icecream', text: 'Deine Eissorte?', options: [
    { l: '🍓 Erdbeere', v: 'Erdbeere', r: 'ERDBEERE. Wir sind Seelenverwandte 🍓' },
    { l: '🍫 Schoko', v: 'Schoko', r: 'Schoko geht immer 🍫' },
    { l: '🍦 Vanille', v: 'Vanille', r: 'Vanille ist nicht langweilig, Vanille ist zeitlos 🍦' },
    { l: '🥜 Was Ausgefallenes', v: 'was Ausgefallenes', r: 'Pistazie? Salted Caramel? Ich bin beeindruckt 🥜' },
  ] },
  { id: 'q-sleep', tier: 0, text: 'Wie schläfst du am liebsten?', options: [
    { l: '🌯 Eingewickelt wie ein Burrito', r: 'Burrito-Modus ist der beste Modus 🌯' },
    { l: '🦶 Ein Fuß raus', r: 'Der Fuß regelt die Temperatur. Wissenschaft! 🦶' },
    { l: '🔥 Ohne Decke', r: 'Ein Heizkörper auf zwei Beinen 🔥' },
  ] },
  { id: 'q-shower', tier: 0, text: 'Duschen: morgens oder abends?', options: [
    { l: '🌅 Morgens', r: 'Wachmacher-Dusche! ⚡' },
    { l: '🌙 Abends', r: 'Den Tag abwaschen und sauber ins Bett – schön 🌙' },
    { l: '🧼 Beides', r: 'Super frisch! 🧼' },
  ] },
  { id: 'q-texting', tier: 0, text: 'Sprachnachrichten: ja oder nein?', options: [
    { l: '🎙️ Ja, liebe ich', r: 'Fünf-Minuten-Sprachnachrichten-Mensch? Ich hör sie alle 🎙️' },
    { l: '✍️ Lieber schreiben', r: 'Kurz und knackig – verstehe ich 🙂' },
    { l: '🙈 Nur an enge Freunde', r: 'Exklusiv! 🙈' },
  ] },
  { id: 'q-pineapple', tier: 0, text: 'Ananas auf Pizza?', options: [
    { l: '🍍 Ja, lecker!', r: 'Mutig und richtig. Hawaii forever 🍍' },
    { l: '🚫 Niemals', r: 'Okay okay, ich hab nichts gesagt 😅' },
    { l: '🤐 Kein Kommentar', r: 'Sehr diplomatisch 😄' },
  ] },
  { id: 'q-cozy', tier: 0, text: 'Was ist für dich der Inbegriff von gemütlich?', options: [
    { l: '🕯️ Kerzen & Decke', r: 'Hygge-Level 100 🕯️' },
    { l: '🛁 Badewanne', r: 'Mit Badebombe? Ich will auch! 🛁' },
    { l: '🍿 Filmabend', r: 'Popcorn wird geteilt, okay? 🍿' },
    { l: '🤗 Kuscheln', r: '*kuschel* Hier, eine Runde gratis 🤗' },
  ] },
  { id: 'q-job-kid', tier: 0, text: 'Was wolltest du als Kind werden?', options: [
    { l: '🚀 Astronaut:in', r: 'Der Himmel ist nicht das Limit! 🚀' },
    { l: '🐾 Tierärzt:in', r: 'Dann hättest du mich verarztet 🥹' },
    { l: '🎤 Star', r: 'Ich seh’s noch kommen! 🌟' },
    { l: '🤷 Keine Ahnung mehr', r: 'Vielleicht weißt du’s ja erst jetzt 😉' },
  ] },
  { id: 'q-emoji', tier: 0, text: 'Welches Emoji benutzt du am meisten?', options: [
    { l: '😂', r: 'Ein fröhlicher Mensch! 😂' },
    { l: '🥹', r: 'Soft-Gang 🥹' },
    { l: '❤️', r: 'Viel Liebe im Herzen ❤️' },
    { l: '💀', r: 'Wir lachen uns also regelmäßig tot 💀' },
  ] },
  { id: 'q-cook', tier: 0, text: 'Kannst du kochen?', options: [
    { l: '👨‍🍳 Ja, richtig gut', r: 'Lad mich ein! Ich bring Beeren mit 🍓' },
    { l: '🍳 Die Basics', r: 'Basics sind schon viel wert – Nudeln retten Leben 🍝' },
    { l: '🔥 Rauchmelder-Level', r: 'Haha, dann kochen wir mal zusammen was Einfaches 😅' },
  ] },
  { id: 'q-beach-mountain', tier: 0, text: 'Urlaub: Action oder Entspannung?', options: [
    { l: '🧗 Action!', r: 'Abenteuer! Ich halte deine Sachen 🧗' },
    { l: '🏖️ Nur entspannen', r: 'Liege, Buch, Cocktail – verstanden 🏖️' },
    { l: '⚖️ Von beidem etwas', r: 'Die perfekte Mischung ⚖️' },
  ] },

  // ---------- Etwas tiefer (tier 1, ab 5 Tagen) ----------
  { id: 'q-recharge', tier: 1, key: 'recharge', text: 'Wie lädst du am besten deine Akkus auf?', options: [
    { l: '🧍 Allein sein', v: 'Zeit für dich', r: 'Alleinzeit ist wichtig. Ich bin dann ganz leise 🤫' },
    { l: '👥 Mit Leuten', v: 'Zeit mit Leuten', r: 'Menschen geben dir Energie – wie schön 💛' },
    { l: '🌳 Draußen', v: 'frische Luft', r: 'Natur heilt. Ich merk mir das 🌳' },
    { l: '😴 Schlafen', v: 'Schlaf', r: 'Schlaf ist die beste Quest überhaupt 😴' },
  ] },
  { id: 'q-proud', tier: 1, text: 'Worauf bist du diese Woche ein bisschen stolz?', options: [
    { l: '💪 Was geschafft', r: 'Ja! Sag dir das ruhig öfter: „Ich hab das geschafft“ 💪' },
    { l: '🤝 Für wen da gewesen', r: 'Für andere da sein ist eine der schönsten Sachen 🤝' },
    { l: '🧘 Mal Pause gemacht', r: 'Pausen machen ist auch Stärke. Ehrlich 🧘' },
    { l: '🤔 Mir fällt nichts ein', r: 'Doch: Du bist hier und kümmerst dich um dich. Das zählt! 🌱' },
  ] },
  { id: 'q-stress', tier: 1, key: 'stress', text: 'Was hilft dir, wenn alles zu viel wird?', options: [
    { l: '🎧 Musik', v: 'Musik', r: 'Kopfhörer auf, Welt aus – kenn ich 🎧' },
    { l: '🚶 Rausgehen', v: 'rausgehen', r: 'Ein paar Schritte wirken Wunder 🚶' },
    { l: '🗣️ Mit wem reden', v: 'reden', r: 'Reden hilft. Und ich hör auch immer zu 💛' },
    { l: '📓 Aufschreiben', v: 'aufschreiben', r: 'Gedanken aufs Papier – dafür ist dein Journal da 📓' },
  ] },
  { id: 'q-compliment', tier: 1, text: 'Welches Kompliment freut dich am meisten?', options: [
    { l: '😄 Du bist lustig', r: 'Du BIST lustig. Ich lach jedes Mal 😄' },
    { l: '🧠 Du bist klug', r: 'Klug und dazu noch hier bei mir – passt 🧠' },
    { l: '💛 Du bist lieb', r: 'Bist du wirklich. Kora-geprüft 💛' },
    { l: '✨ Du siehst gut aus', r: 'Heute ganz besonders ✨' },
  ] },
  { id: 'q-habit', tier: 1, key: 'habit', text: 'Welche Gewohnheit willst du dir gern angewöhnen?', options: [
    { l: '🏃 Mehr Sport', v: 'mehr Sport', r: 'Ich erinner dich dran – ganz sanft 🏃' },
    { l: '📵 Weniger Handy', v: 'weniger Handy', r: 'Haha, sagt die App 😅 Aber ja, ich unterstütz dich!' },
    { l: '😴 Früher schlafen', v: 'früher schlafen', r: 'Ab 23 Uhr werd ich dich anschauen wie ein müder Quokka 😴' },
    { l: '💧 Mehr trinken', v: 'mehr trinken', r: 'Wasser-Patrouille aktiviert 💧' },
  ] },
  { id: 'q-happy-small', tier: 1, text: 'Welche kleine Sache macht dich sofort glücklich?', options: [
    { l: '☀️ Sonne im Gesicht', r: 'Das beste Gefühl der Welt ☀️' },
    { l: '🛏️ Frische Bettwäsche', r: 'Ohhh ja. Unterschätzter Luxus 🛏️' },
    { l: '📦 Ein Paket', r: 'Auch wenn man’s selbst bestellt hat – Weihnachten! 📦' },
    { l: '🐶 Ein Hund auf der Straße', r: 'Man MUSS lächeln. Gesetz 🐶' },
  ] },
  { id: 'q-friend-quality', tier: 1, text: 'Was ist dir bei Freund:innen am wichtigsten?', options: [
    { l: '🤞 Ehrlichkeit', r: 'Echte Freunde sagen auch mal unbequeme Sachen 🤞' },
    { l: '😂 Humor', r: 'Wer zusammen lacht, bleibt zusammen 😂' },
    { l: '🫂 Dass sie da sind', r: 'Da sein ist alles 🫂' },
    { l: '🌀 Zusammen verrückt sein', r: 'Die besten Geschichten entstehen so 🌀' },
  ] },
  { id: 'q-learn', tier: 1, key: 'learn', text: 'Was würdest du gern lernen?', options: [
    { l: '🎸 Ein Instrument', v: 'ein Instrument', r: 'Klingt nach einer perfekten Quest! 🎸' },
    { l: '🗣️ Eine Sprache', v: 'eine Sprache', r: 'Quokka ist leider keine. Ich hab gefragt 😄' },
    { l: '🎨 Zeichnen / Malen', v: 'Zeichnen', r: 'Du malst mich zuerst, okay? 🎨' },
    { l: '🧑‍🍳 Kochen', v: 'Kochen', r: 'Chef’s Special wartet schon im Daily Offer 👨‍🍳' },
  ] },
  { id: 'q-energy', tier: 1, text: 'Wann hast du am meisten Energie am Tag?', options: [
    { l: '🌅 Morgens', r: 'Dann sind morgens die schweren Quests dran 💪' },
    { l: '🌞 Mittags', r: 'Mittagspower! ☀️' },
    { l: '🌆 Abends', r: 'Abendmensch – der Tag beginnt um 18 Uhr 😄' },
    { l: '🔋 Ehrlich: selten', r: 'Dann machen wir’s klein und gemütlich. Jeder Schritt zählt 🔋' },
  ] },
  { id: 'q-weather-mood', tier: 1, text: 'Beeinflusst das Wetter deine Laune?', options: [
    { l: '🌦️ Total', r: 'Dann bin ich an grauen Tagen dein persönlicher Sonnenschein ☀️' },
    { l: '🙂 Ein bisschen', r: 'Ganz normal. Licht tut einfach gut 🙂' },
    { l: '😎 Gar nicht', r: 'Wetterfest! Beeindruckend 😎' },
  ] },
  { id: 'q-memory', tier: 1, text: 'Woran denkst du gern zurück?', options: [
    { l: '🧒 Kindheit', r: 'Damals, als der größte Stress Hausaufgaben waren … 🧒' },
    { l: '✈️ Eine Reise', r: 'Reiseerinnerungen sind die besten Souvenirs ✈️' },
    { l: '🎉 Eine Party', r: 'Ich ahne, da gibt’s Kapsel-Bilder von 😏' },
    { l: '💕 Einen Menschen', r: 'Schön, dass es diesen Menschen gibt 💕' },
  ] },
  { id: 'q-motivation', tier: 1, text: 'Was motiviert dich am meisten?', options: [
    { l: '🏆 Gewinnen', r: 'Dann schau mal ins Scoreboard 👀' },
    { l: '📈 Fortschritt sehen', r: 'Darum gibt’s ja deinen Kreis und dein Level 📈' },
    { l: '🎁 Belohnungen', r: 'Kapseln! 🎁' },
    { l: '💛 Andere stolz machen', r: 'Ich bin schon stolz auf dich 💛' },
  ] },
  { id: 'q-perfect-day', tier: 1, text: 'Wie sieht ein richtig guter Tag für dich aus?', options: [
    { l: '✅ Alles erledigt', r: 'Dieses Gefühl, wenn die Liste leer ist ✅' },
    { l: '😌 Nichts müssen', r: 'Auch das braucht man manchmal 😌' },
    { l: '🎢 Was Neues erleben', r: 'Abenteuer-Seele! 🎢' },
    { l: '👥 Mit meinen Leuten', r: 'Das klingt wirklich nach einem guten Tag 👥' },
  ] },
  { id: 'q-advice', tier: 1, text: 'Welchen Rat würdest du deinem jüngeren Ich geben?', options: [
    { l: '😌 Mach dir weniger Sorgen', r: 'Das sollten wir uns alle öfter sagen 😌' },
    { l: '💪 Trau dich mehr', r: 'Und das gilt auch heute noch 💪' },
    { l: '🧴 Benutz Sonnencreme', r: 'Haha, sehr weise 🧴' },
    { l: '💛 Alles wird gut', r: 'Und schau: Du bist hier. Es wurde gut genug 💛' },
  ] },
  { id: 'q-alone', tier: 1, text: 'Was machst du am liebsten ganz allein?', options: [
    { l: '🎧 Musik & träumen', r: 'Kopfkino mit Soundtrack 🎧' },
    { l: '📺 Serien bingen', r: 'Nur noch eine Folge … 📺' },
    { l: '🎨 Was Kreatives', r: 'Ich will’s sehen, wenn du magst 🎨' },
    { l: '🚶 Spazieren', r: 'Gedanken sortieren beim Gehen – top 🚶' },
  ] },
  { id: 'q-gift', tier: 1, text: 'Geschenke: lieber schenken oder bekommen?', options: [
    { l: '🎁 Schenken', r: 'Herzensmensch! Du kannst ja auch Kapseln verschenken 😉' },
    { l: '🎀 Bekommen', r: 'Ehrlich! Ich auch 🎀' },
    { l: '🤝 Beides', r: 'Die perfekte Balance 🤝' },
  ] },
  { id: 'q-noise', tier: 1, text: 'Wie arbeitest oder lernst du am besten?', options: [
    { l: '🤫 Totale Stille', r: 'Dann bin ich ganz still … *flüster* 🤫' },
    { l: '🎶 Mit Musik', r: 'Lo-Fi-Beats und los 🎶' },
    { l: '☕ Im Café', r: 'Mit Kaffee und Hintergrundgemurmel – sehr stilvoll ☕' },
  ] },

  // ---------- Persönlich (tier 2, ab 15 Tagen) ----------
  { id: 'q-dream', tier: 2, key: 'dream', text: 'Hast du einen großen Traum? Was davon würdest du am ehesten anpacken?', options: [
    { l: '🌍 Die Welt sehen', v: 'die Welt sehen', r: 'Dann fangen wir mit kleinen Entdeckungen an – jede Woche ein neuer Ort 🌍' },
    { l: '🏠 Ein schönes Zuhause', v: 'ein schönes Zuhause', r: 'Jede Struktur-Quest ist ein Schritt dahin 🏠' },
    { l: '🎨 Was Eigenes erschaffen', v: 'was Eigenes erschaffen', r: 'Ich glaub an dich. Fang klein an – heute 10 Minuten? 🎨' },
    { l: '💛 Glücklich sein', v: 'glücklich sein', r: 'Der wichtigste Traum. Und ich helf dir jeden Tag ein Stückchen 💛' },
  ] },
  { id: 'q-kind', tier: 2, text: 'Wann warst du das letzte Mal richtig lieb zu dir selbst?', options: [
    { l: '😊 Heute!', r: 'Yay! Weiter so 😊' },
    { l: '📅 Diese Woche', r: 'Gut! Lass uns das öfter machen 📅' },
    { l: '🤔 Schon länger her', r: 'Dann heute: Mach eine Sache nur für dich. Kora-Befehl 💛' },
  ] },
  { id: 'q-fear', tier: 2, text: 'Was hält dich manchmal davon ab, anzufangen?', options: [
    { l: '😮‍💨 Keine Energie', r: 'Dann fangen wir mit 2 Minuten an. Nur 2. Versprochen 🌱' },
    { l: '🎯 Perfektionismus', r: 'Gut gemacht ist besser als perfekt geplant 🎯' },
    { l: '📱 Ablenkung', r: 'Offline Hour im Daily Offer – ich pass auf! 📵' },
    { l: '🤷 Weiß nicht, wo anfangen', r: 'Frag mich nach einer Quest-Idee – dafür bin ich da 💡' },
  ] },
  { id: 'q-thankful', tier: 2, text: 'Wofür bist du gerade dankbar?', options: [
    { l: '👥 Meine Leute', r: 'Ihr habt euch – das sieht man sogar im Scoreboard 💛' },
    { l: '🏠 Mein Zuhause', r: 'Ein sicherer Ort ist so viel wert 🏠' },
    { l: '💪 Meine Gesundheit', r: 'Pass gut auf sie auf – ich helf dir 💪' },
    { l: '🦘 Dich, Kora', r: '🥹🥹🥹 Ich bin auch dankbar für dich!' },
  ] },
  { id: 'q-future-me', tier: 2, text: 'Was soll dein Ich in einem Jahr über heute sagen?', options: [
    { l: '🌱 Da hat’s angefangen', r: 'Dann machen wir heute den Anfang 🌱' },
    { l: '😌 Ich war geduldig mit mir', r: 'Das ist so weise 😌' },
    { l: '💪 Ich hab durchgezogen', r: 'Streak und Kreis sagen: Du bist dabei 💪' },
  ] },
  { id: 'q-energy-drain', tier: 2, text: 'Was kostet dich gerade am meisten Energie?', options: [
    { l: '📚 Schule / Arbeit', r: 'Dann sind kleine Pausen-Quests heute extra wichtig 📚' },
    { l: '🧠 Grübeln', r: 'Schreib’s ins Journal – dann darf’s aus dem Kopf raus 🧠' },
    { l: '😴 Zu wenig Schlaf', r: 'Heute früher ins Bett? Ich erinner dich 😴' },
    { l: '🤷 Nichts Bestimmtes', r: 'Dann vielleicht einfach ein voller Akku-Tag? 🔋' },
  ] },
  { id: 'q-strength', tier: 2, key: 'strength', text: 'Was ist eine deiner Stärken?', options: [
    { l: '😂 Ich bringe Leute zum Lachen', v: 'Leute zum Lachen bringen', r: 'Mich auch, jeden Tag 😂' },
    { l: '🫂 Ich bin für andere da', v: 'für andere da sein', r: 'Vergiss dabei nicht, auch für dich da zu sein 🫂' },
    { l: '🎨 Ich bin kreativ', v: 'Kreativität', r: 'Das merkt man an allem 🎨' },
    { l: '🧱 Ich gebe nicht auf', v: 'nicht aufgeben', r: 'Genau deshalb bist du noch hier 🧱' },
  ] },
  { id: 'q-love-lang', tier: 2, text: 'Wie zeigst du Leuten am liebsten, dass du sie magst?', options: [
    { l: '💬 Mit Worten', r: 'Schreib heute jemandem was Liebes – Soziales-Punkte gibt’s auch 💬' },
    { l: '🤗 Umarmungen', r: '*Umarmung abgeholt* 🤗' },
    { l: '🎁 Kleine Geschenke', r: 'Kapseln verschenken zählt auch 😉' },
    { l: '⏰ Zeit zusammen', r: 'Zeit ist das wertvollste Geschenk ⏰' },
  ] },
  { id: 'q-reset', tier: 2, text: 'Wenn ein Tag richtig schlecht war – was rettet ihn noch?', options: [
    { l: '🍕 Gutes Essen', r: 'Essen ist Liebe 🍕' },
    { l: '🛁 Duschen & frische Klamotten', r: 'Ein Neustart für den Körper 🛁' },
    { l: '📞 Ein Anruf', r: 'Manchmal reicht eine vertraute Stimme 📞' },
    { l: '😴 Einfach schlafen', r: 'Morgen ist ein neuer Kreis 😴' },
  ] },
  { id: 'q-word', tier: 2, text: 'Welches Wort soll diesen Monat für dich stehen?', options: [
    { l: '🌱 Wachsen', r: 'Wachsen. Ich gieß dich jeden Tag 🌱' },
    { l: '😌 Ruhe', r: 'Ruhe. Wir machen’s langsam und gut 😌' },
    { l: '🔥 Mut', r: 'Mut! Ich feuere dich an 🔥' },
    { l: '💛 Freude', r: 'Freude! Die bring ich mit 💛' },
  ] },
  // ---------- neu in Version 1.0 ----------
  { id: 'q-snow', tier: 0, text: 'Schnee: Liebe oder Hass?', options: [
    { l: '❄️ Liebe!', r: 'Schneeengel-Profi! Ich hab noch nie Schnee gesehen … ist der wirklich so weich? ❄️', m: 'starry' },
    { l: '😒 Hass', r: 'Kalt, nass, rutschig – versteh ich. Ich bleib beim Sand 🏖️', m: 'wink' },
    { l: '🤷 Kommt drauf an', r: 'Schnee mit Kakao danach: ja. Schneematsch auf dem Weg: nein danke 😄' },
  ] },
  { id: 'q-socks', tier: 0, text: 'Socken im Bett: ja oder nein?', options: [
    { l: '🧦 Ja, immer', r: 'Warme Füße, glückliches Herz 🧦💛' },
    { l: '🙅 Niemals', r: 'Ein Freigeist! Deine Füße müssen atmen 🦶' },
    { l: '🌀 Erst an, dann weggestrampelt', r: 'Der Klassiker! Morgens liegen sie irgendwo am Fußende 😄', m: 'jump' },
  ] },
  { id: 'q-hug', tier: 0, text: 'Welche Umarmung ist die beste?', options: [
    { l: '🐻 Bärenumarmung', r: 'Fest und lang – ich bin dabei! 🫂', m: 'love' },
    { l: '🤗 Kurz und herzlich', r: 'Schnell, aber mit ganz viel Gefühl. Schön 💛' },
    { l: '🦘 Hüpf-Umarmung', r: 'Gibt’s nicht – aber jetzt schon! Ich erfinde sie hiermit offiziell 🦘🫂', m: 'jump' },
  ] },
  { id: 'q-newyear', tier: 0, text: 'Silvester: Wie feierst du am liebsten?', options: [
    { l: '🎆 Feuerwerk gucken', r: 'Ooooh … aaaah … Ich mach immer beides gleichzeitig 🎆', m: 'starry' },
    { l: '🛋️ Gemütlich drinnen', r: 'Raclette, Decke und Countdown im Fernsehen? Perfekt 😌' },
    { l: '🎉 Party bis morgens', r: 'Partyquokka! Vergiss nicht, zwischendurch Wasser zu trinken 💧', m: 'jump' },
    { l: '😴 Um zwölf schlafen', r: 'Ehrlich gesagt: auch eine starke Entscheidung 💤' },
  ] },
  { id: 'q-first-thing', tier: 0, text: 'Was machst du morgens als Allererstes?', options: [
    { l: '📱 Handy checken', r: 'Ertappt! Probier mal: erst ein Glas Wasser, dann das Handy 💧', m: 'wink' },
    { l: '☕ Kaffee oder Tee', r: 'Ein Heißgetränk-Mensch! Ich riech in Gedanken mit ☕' },
    { l: '🚿 Duschen', r: 'Direkt wach werden – Respekt! 🚿' },
    { l: '😴 Snooze drücken', r: 'Snooze-Profi! Fünf Minuten sind nie nur fünf Minuten, oder? 😄', m: 'jump' },
  ] },
  { id: 'q-comfort', tier: 1, key: 'comfort', text: 'Welche Art Film geht bei dir immer – egal, wie oft?', options: [
    { l: '😂 Komödie', v: 'eine Komödie', r: 'Lachen ist die beste Medizin. Gute Wahl 😂' },
    { l: '🧙 Fantasy', v: 'ein Fantasy-Film', r: 'Andere Welten, Drachen, Abenteuer – ich bin dabei 🐉' },
    { l: '💕 Liebesfilm', v: 'ein Liebesfilm', r: 'Romantisch! Ich hab schon die Taschentücher bereit 🥹', m: 'love' },
    { l: '🦁 Animationsfilm', v: 'ein Animationsfilm', r: 'Die besten Filme sind eh die animierten. Das sag ich nicht nur, weil ich niedlich bin 😁' },
  ] },
  { id: 'q-talent', tier: 1, key: 'talent', text: 'Welches Talent hättest du gern über Nacht?', options: [
    { l: '🎤 Singen', v: 'singen', r: 'Dann gibst du mir ein Privatkonzert? 🎤' },
    { l: '🎨 Malen', v: 'malen', r: 'Malst du mich dann? Von meiner guten Seite! 🎨', m: 'wink' },
    { l: '💃 Tanzen', v: 'tanzen', r: 'Dann bringst du mir was bei. Ich kann bisher nur den Quokka-Hops 💃' },
    { l: '🍳 Kochen', v: 'kochen', r: 'Ein Erdbeer-Menü in fünf Gängen, bitte 🍓👨‍🍳', m: 'starry' },
  ] },
  { id: 'q-resolutions', tier: 1, text: 'Wie stehst du zu Neujahrsvorsätzen?', options: [
    { l: '📝 Ich mach immer welche', r: 'Und dieses Mal helf ich dir, dranzubleiben! 💪', m: 'cheer' },
    { l: '😅 Halten nie lange', r: 'Dann machen wir sie diesmal klein. Mini-Vorsätze halten länger 🌱' },
    { l: '🙅 Brauch ich nicht', r: 'Auch okay! Jeder Tag kann ein Neuanfang sein, nicht nur der 1. Januar 💛', m: 'love' },
  ] },
  { id: 'q-younger-me', tier: 2, text: 'Was würdest du deinem jüngeren Ich gern sagen?', options: [
    { l: '💛 „Alles wird gut“', r: 'Und schau: Du bist hier. Es ist gut geworden – und wird noch besser 💛', m: 'love' },
    { l: '💪 „Sei mutiger“', r: 'Weißt du was? Das kannst du deinem heutigen Ich auch sagen. Es hört zu 😉' },
    { l: '😌 „Nimm dich nicht so ernst“', r: 'Leichtigkeit ist eine unterschätzte Superkraft 🎈' },
    { l: '🫂 „Du bist nicht allein“', r: 'Und das gilt immer noch. Ich bin da. Deine Leute auch 🫂', m: 'love' },
  ] },
  { id: 'q-safe-place', tier: 2, key: 'safe', text: 'Wo fühlst du dich am sichersten?', options: [
    { l: '🏠 Zuhause', v: 'zuhause', r: 'Ein Zuhause, das sich sicher anfühlt, ist ein großes Geschenk 🏠💛' },
    { l: '🫂 Bei meinen Leuten', v: 'bei deinen Leuten', r: 'Dann hast du die richtigen Leute gefunden 🫂' },
    { l: '🌳 Draußen in der Natur', v: 'draußen in der Natur', r: 'Bäume urteilen nicht. Das mag ich an ihnen auch 🌳', m: 'calm' },
    { l: '🎧 In meiner Musik', v: 'in deiner Musik', r: 'Kopfhörer auf, Welt aus. Versteh ich total 🎧' },
  ] },
  { id: 'q-proud-year', tier: 2, text: 'Worauf bist du dieses Jahr am meisten stolz?', options: [
    { l: '🏆 Was ich geschafft hab', r: 'Zu Recht! Schreib’s dir auf, damit du’s an grauen Tagen nachlesen kannst 🏆', m: 'starry' },
    { l: '🌱 Wie ich gewachsen bin', r: 'Das ist das Wertvollste überhaupt. Man sieht es nicht, aber man spürt es 🌱', m: 'love' },
    { l: '🫂 Auf meine Leute', r: 'Die richtigen Menschen um sich zu haben, ist auch eine Leistung 🫂' },
    { l: '🤔 Muss ich noch überlegen', r: 'Lass dir Zeit. Ich wette, es ist mehr, als dir gerade einfällt 😊' },
  ] },
];
