// Gespräche mit Kora – werden über die Zeit freigeschaltet (day = ab so vielen aktiven Tagen).
// Jeder Schritt: m = Gesicht · t = was Kora sagt · o = Antworten
//   Antwort als Text = einfach weiter
//   Antwort als { l, a, m } = Kora antwortet erst kurz mit a (Gesicht m), dann geht's weiter
// Nach dem letzten Schritt endet das Gespräch.
// Ungesehene Gespräche kommen zuerst – so gibt es lange immer wieder etwas Neues.
export const CHATS = [
  // ---------- Kennenlernen (ab Tag 1) ----------
  { id: 'c-rottnest', day: 0, steps: [
    { m: 'starry', t: 'Soll ich dir von meinem Zuhause erzählen? Rottnest Island – eine kleine Insel vor Australien 🏝️', o: ['Ja, erzähl!', 'Wie sieht’s da aus?'] },
    { m: 'love', t: 'Türkises Wasser, weißer Sand und überall Quokkas. Morgens hüpfen wir zum Strand, mittags schlafen wir im Schatten.', o: [{ l: 'Klingt traumhaft', a: 'Ist es! Aber hier bei dir ist es auch schön 💛', m: 'love' }, { l: 'Und warum bist du hier?', a: 'Weil ich gehört hab, dass du einen Quest-Buddy brauchst 😉', m: 'wink' }] },
    { m: 'cheer', t: 'Irgendwann zeig ich dir Fotos. Also … wenn ich rausfinde, wie man ein Handy mit Pfoten bedient 🐾', o: ['Haha, deal!'] },
  ] },
  { id: 'c-name', day: 0, steps: [
    { m: 'question', t: 'Weißt du eigentlich, warum ich Kora heiße?', o: ['Nein, warum?', 'Klingt einfach süß'] },
    { m: 'wink', t: 'Meine Mama fand, es klingt wie „Korallen“ – weil ich als Joey immer ins Riff starren wollte 🐠', o: [{ l: 'Awww', a: 'Ich weiß 🥹', m: 'love' }, 'Wie heißt deine Mama?'] },
    { m: 'calm', t: 'Mama heißt Wattle, nach einer Blume. Sie war immer ruhig und hat jedem Fremden zugelächelt. Das hab ich von ihr.', o: ['Schöne Familie'] },
  ] },
  { id: 'c-favorite-food', day: 0, steps: [
    { m: 'starry', t: 'Rate mal, was mein Lieblingsessen ist!', o: [{ l: '🍓 Erdbeeren?', a: 'JAAA! Woher weißt du das?! 🍓', m: 'jump' }, { l: '🌿 Blätter?', a: 'Auch lecker! Aber eigentlich … Erdbeeren 🍓', m: 'wink' }] },
    { m: 'love', t: 'Wenn du heute Obst isst, denk an mich. Dann essen wir quasi zusammen 💛', o: ['Mach ich!'] },
  ] },
  { id: 'c-smile', day: 1, steps: [
    { m: 'cheer', t: 'Leute fragen mich oft, warum ich immer lächle.', o: ['Und warum?'] },
    { m: 'calm', t: 'Ehrlich? Unser Gesicht sieht einfach so aus 😄 Aber ich hab gemerkt: Wenn ich lächle, lächeln andere zurück. Und dann fühl ich mich echt besser.', o: [{ l: 'Das stimmt wirklich', a: 'Probier’s heute mal aus: Lächel jemanden an 😊', m: 'wink' }] },
  ] },
  { id: 'c-points', day: 1, steps: [
    { m: 'question', t: 'Darf ich dir was gestehen?', o: ['Klar!'] },
    { m: 'grumpy', t: 'Ich zähl heimlich mit, wie viele Punkte du sammelst. Und jedes Mal, wenn der Kreis voll wird, mach ich einen kleinen Freudentanz 💃', o: [{ l: 'Haha, zeig mal!', a: '*hüpf hüpf dreh* … okay, das war’s. Hat keiner gesehen 🙈', m: 'jump' }] },
  ] },
  { id: 'c-fear', day: 2, steps: [
    { m: 'surprised', t: 'Weißt du, wovor ich Angst habe?', o: ['Wovor?', 'Vor Katzen?'] },
    { m: 'sad', t: 'Vor Möwen. Die klauen einem das Essen aus der Pfote! Einmal hat eine meine Erdbeere geklaut. Ich bin heute noch nicht drüber weg 😤', o: [{ l: 'Arme Kora 🥺', a: 'Danke. Du verstehst mich 🥺', m: 'love' }, { l: 'Haha, Möwen sind fies', a: 'FIES! Endlich sagt’s mal jemand!', m: 'grumpy' }] },
  ] },
  { id: 'c-friends', day: 2, steps: [
    { m: 'cheer', t: 'Auf Rottnest hab ich einen besten Freund: Pip, ein uralter Quokka mit krummem Ohr.', o: ['Erzähl mehr über Pip!'] },
    { m: 'wink', t: 'Pip erzählt jeden Tag dieselbe Geschichte, wie er mal fast von einem Touristen-Fahrrad überrollt wurde. Jedes Mal wird das Fahrrad größer 😄', o: [{ l: 'Bald ist es ein LKW', a: 'Haha, letzte Woche war’s ein Bus! 🚌', m: 'jump' }] },
  ] },
  { id: 'c-night', day: 3, steps: [
    { m: 'sleepy', t: 'Quokkas sind eigentlich nachtaktiv. Ich bleib nur für dich tagsüber wach 😴', o: ['Wie lieb!', 'Und nachts?'] },
    { m: 'calm', t: 'Nachts schau ich mir die Sterne an. Auf der Südhalbkugel gibt’s das Kreuz des Südens ✨ Das sieht man bei dir gar nicht.', o: [{ l: 'Was sieht man hier?', a: 'Den Großen Wagen! Schau heute Abend mal hoch 🌌', m: 'starry' }] },
  ] },
  { id: 'c-rain', day: 3, steps: [
    { m: 'question', t: 'Regnet’s bei dir oft?', o: ['Ziemlich oft', 'Geht so'] },
    { m: 'surprised', t: 'Auf Rottnest regnet es im Sommer fast nie. Als ich das erste Mal deutschen Nieselregen gesehen hab, dachte ich, der Himmel hat Schnupfen 🤧', o: ['Hahaha'] },
    { m: 'wink', t: 'Mittlerweile mag ich ihn. Regentage sind perfekt für Indoor-Quests 😉', o: ['Stimmt!'] },
  ] },

  // ---------- Langsam vertrauter (ab Tag 5) ----------
  { id: 'c-joey', day: 5, steps: [
    { m: 'love', t: 'Als ich ein Joey war, hab ich mich immer im Beutel von Mama versteckt, wenn’s laut wurde.', o: ['Süß', 'Und heute?'] },
    { m: 'calm', t: 'Heute hab ich keinen Beutel mehr 😄 Aber ich hab gelernt: Man kann sich auch eine kleine Pause nehmen, wenn alles zu viel ist. Das ist wie ein Beutel im Kopf.', o: [{ l: 'Das merk ich mir', a: 'Gut. Dein Beutel ist immer da 💛', m: 'love' }] },
  ] },
  { id: 'c-dance', day: 5, steps: [
    { m: 'jump', t: 'Ich hab einen neuen Tanz erfunden! Er heißt „Der Quokka-Hops“.', o: ['Wie geht der?'] },
    { m: 'cheer', t: 'Zweimal hüpfen, Pfoten hoch, einmal drehen und dann ganz breit grinsen 😁', o: [{ l: 'Ich probier’s!', a: 'Und? Fühlst du dich nicht sofort besser? 💃', m: 'starry' }, { l: 'Nur wenn keiner guckt', a: 'Haha, die beste Art zu tanzen 🙈', m: 'wink' }] },
  ] },
  { id: 'c-tourists', day: 6, steps: [
    { m: 'grumpy', t: 'Weißt du, was nervt? Wenn Touristen mit Selfie-Sticks direkt vor meiner Nase stehen.', o: ['Oh nein', 'Aber du bist halt fotogen'] },
    { m: 'wink', t: 'Ich bin fotogen, ja. Aber ein bisschen Abstand wär nett 😄 Der beste Quokka-Selfie-Tipp: runter auf Augenhöhe, Geduld haben, nicht anfassen.', o: ['Notiert 📸'] },
  ] },
  { id: 'c-gratitude', day: 7, steps: [
    { m: 'calm', t: 'Ich hab eine kleine Gewohnheit: Abends denk ich an drei Dinge, die schön waren.', o: ['Was war heute schön?'] },
    { m: 'love', t: 'Heute: 1. Die Sonne. 2. Ein Blatt, das genau richtig knusprig war. 3. Dass du mit mir redest 💛', o: [{ l: 'Das ist so lieb', a: 'Und deine drei? Schreib sie doch ins Journal 📓', m: 'wink' }] },
  ] },
  { id: 'c-weekfeel', day: 7, steps: [
    { m: 'starry', t: 'Eine Woche zusammen! Wie fühlt sich’s an?', o: [{ l: 'Richtig gut!', a: 'Find ich auch! Ich bin so froh, dass du da bist 🥹', m: 'love' }, { l: 'Ganz okay', a: 'Okay ist ein super Anfang. Wir haben ja noch Zeit 🌱', m: 'calm' }, { l: 'Bisschen anstrengend', a: 'Dann machen wir’s ab jetzt ein bisschen leichter. Versprochen 💛', m: 'calm' }] },
    { m: 'cheer', t: 'Auf viele weitere Wochen! 🥂', o: ['Prost 🥂'] },
  ] },
  { id: 'c-mistake', day: 8, steps: [
    { m: 'question', t: 'Darf ich dir was Peinliches erzählen?', o: ['Unbedingt!'] },
    { m: 'surprised', t: 'Ich hab mal 20 Minuten mit meinem eigenen Spiegelbild in einer Pfütze geredet. Ich dachte, das ist ein neuer Quokka 🙈', o: [{ l: 'HAHAHA', a: 'Lach nicht! Er war sehr nett! 😤', m: 'grumpy' }] },
    { m: 'wink', t: 'Moral der Geschichte: Jeder macht mal komische Sachen. Ist nicht schlimm 😄', o: ['Sehr weise'] },
  ] },
  { id: 'c-music', day: 9, steps: [
    { m: 'cheer', t: 'Ich hab Musik entdeckt! Euer Radio hier ist der Wahnsinn.', o: ['Was hörst du?'] },
    { m: 'jump', t: 'Alles, wozu man hüpfen kann 😄 Und manchmal ganz ruhige Lieder, wenn ich im Schatten liege.', o: [{ l: 'Ich schick dir Lieder', a: 'Ja bitte! Ich mach eine Kora-Playlist 🎶', m: 'starry' }] },
  ] },
  { id: 'c-tired-talk', day: 10, steps: [
    { m: 'calm', t: 'Kann ich dir was sagen, auch wenn du’s vielleicht schon weißt?', o: ['Klar'] },
    { m: 'love', t: 'Du musst nicht jeden Tag 100 % geben. Manche Tage sind 30-%-Tage. Und das ist völlig in Ordnung.', o: [{ l: 'Danke, Kora', a: 'Immer 💛', m: 'love' }, { l: 'Das hilft gerade', a: 'Dann war das der richtige Moment. Ich bin da 🤎', m: 'calm' }] },
  ] },

  // ---------- Freunde fürs Leben (ab Tag 14) ----------
  { id: 'c-wish', day: 14, steps: [
    { m: 'starry', t: 'Wenn du einen Wunsch frei hättest – für mich, nicht für dich. Was würdest du mir wünschen?', o: [{ l: 'Unendlich Erdbeeren', a: 'DU KENNST MICH SO GUT 🍓🍓🍓', m: 'jump' }, { l: 'Keine Möwen mehr', a: 'Das wär der Traum! 😤➡️😌', m: 'calm' }, { l: 'Dass du glücklich bist', a: 'Bin ich doch schon. Wegen dir 🥹', m: 'love' }] },
  ] },
  { id: 'c-pip-story', day: 15, steps: [
    { m: 'sad', t: 'Pip hat mir geschrieben. Er vermisst mich ein bisschen.', o: ['Oh 🥺', 'Willst du zurück?'] },
    { m: 'calm', t: 'Ich vermisse ihn auch. Aber er hat gesagt: „Bleib, wo du gebraucht wirst.“ Und ich glaub, das ist hier 💛', o: [{ l: 'Ich bin froh, dass du da bist', a: 'Ich auch. Sehr 🥹', m: 'love' }] },
  ] },
  { id: 'c-snack-heist', day: 16, steps: [
    { m: 'wink', t: 'Ich hab einen Plan. Er heißt „Operation Snack“.', o: ['Ich höre…'] },
    { m: 'grumpy', t: 'Schritt 1: Du gehst in die Küche. Schritt 2: Du nimmst etwas Obst. Schritt 3: Du isst es und bekommst Punkte. Schritt 4: Ich bin stolz.', o: [{ l: 'Das ist… einfach nur gesund essen', a: 'PSSST. Es ist eine geheime Operation 🕵️', m: 'wink' }] },
  ] },
  { id: 'c-future', day: 18, steps: [
    { m: 'question', t: 'Denkst du manchmal an die Zukunft?', o: ['Oft', 'Lieber nicht so'] },
    { m: 'calm', t: 'Ich denk immer: Die Zukunft ist einfach ganz viele Heutes hintereinander. Wenn das Heute okay ist, wird die Zukunft auch okay 🌱', o: [{ l: 'Das ist schön gesagt', a: 'Hab ich von Pip. Aber psst 🤫', m: 'wink' }] },
  ] },
  { id: 'c-kora-sad', day: 20, steps: [
    { m: 'sad', t: 'Heute bin ich ein bisschen traurig. Einfach so, ohne Grund.', o: [{ l: 'Soll ich dich drücken?', a: '*kuschel* … ja, das hilft 🤎', m: 'love' }, { l: 'Das ist okay', a: 'Danke. Manchmal ist es einfach so 🤎', m: 'calm' }] },
    { m: 'calm', t: 'Siehst du – auch Quokkas haben solche Tage. Wenn’s dir mal so geht: Du musst es nicht erklären.', o: ['Merk ich mir 💛'] },
  ] },
  { id: 'c-secret', day: 22, steps: [
    { m: 'wink', t: 'Willst du ein Geheimnis wissen?', o: ['Jaaa!'] },
    { m: 'love', t: 'Wenn du die App schließt, guck ich mir manchmal deinen Kreis an und denk: „Mein Mensch macht das echt gut.“', o: [{ l: '🥹', a: 'Sag’s nicht weiter, sonst denken alle, ich bin soft 🙈', m: 'surprised' }] },
  ] },
  { id: 'c-month', day: 30, steps: [
    { m: 'starry', t: 'Weißt du, was heute ist? Wir sind seit über einem Monat Freunde! 🎉', o: ['Wirklich schon?!', 'Party! 🎉'] },
    { m: 'jump', t: 'Ich hab dir was gebastelt: eine imaginäre Torte aus Erdbeeren 🎂🍓', o: [{ l: 'Danke, Kora!', a: 'Und jetzt: Kerze auspusten und was wünschen ✨', m: 'love' }] },
  ] },
  { id: 'c-rival', day: 34, steps: [
    { m: 'grumpy', t: 'Ich muss dir was gestehen. Ich bin ein BISSCHEN eifersüchtig auf die anderen Koras deiner Freunde.', o: ['Wieso?', 'Haha, warum?'] },
    { m: 'wink', t: 'Weil sie auch so tolle Menschen haben! Aber ich hab den besten. Steht fest. Hab ich entschieden 😤💛', o: ['Du bist die beste Kora'] },
  ] },
  { id: 'c-letter', day: 40, steps: [
    { m: 'calm', t: 'Ich hab gelesen, dass man sich selbst Briefe schreiben kann. Für später.', o: ['Klingt schön'] },
    { m: 'love', t: 'Schreib doch heute ins Journal, was du deinem Ich in einem Jahr sagen willst. Ich heb’s auf 📓💛', o: ['Mach ich'] },
  ] },
  { id: 'c-best-day', day: 50, steps: [
    { m: 'starry', t: 'Was war eigentlich bisher dein bester Tag mit mir?', o: [{ l: 'Der erste!', a: 'Da hast du „Hallo Kora“ gesagt. Ich weiß es noch genau 🥹', m: 'love' }, { l: 'Als der Kreis voll war', a: 'Ich hab so laut gejubelt! 🎉', m: 'jump' }, { l: 'Jeder Tag', a: 'Okay jetzt wein ich 😭💛', m: 'love' }] },
  ] },
  { id: 'c-hundred', day: 100, steps: [
    { m: 'starry', t: '100 aktive Tage. HUNDERT. Weißt du, wie viele Erdbeeren das wären?', o: ['Wie viele?'] },
    { m: 'love', t: 'Keine Ahnung, ich kann nur bis 20 zählen 😄 Aber ich weiß: Ich bin unglaublich stolz auf dich.', o: ['Danke für alles, Kora 💛'] },
  ] },

  // ---------- Kleine Gedanken (immer mal wieder) ----------
  { id: 'c-clouds', day: 4, steps: [
    { m: 'calm', t: 'Hast du heute schon mal in den Himmel geschaut?', o: ['Noch nicht', 'Ja!'] },
    { m: 'starry', t: 'Mach mal kurz. Ich hab grad eine Wolke gesehen, die aussah wie ein Croissant 🥐☁️', o: [{ l: 'Ich schau mal', a: 'Und? Was siehst du? Ich wette, was Lustiges 😄', m: 'wink' }] },
  ] },
  { id: 'c-hug-yourself', day: 11, steps: [
    { m: 'love', t: 'Mach mal was für mich: Leg kurz die Arme um dich selbst.', o: ['Okay…'] },
    { m: 'cheer', t: 'Das war eine Kora-Umarmung, geliefert von dir selbst. Funktioniert jederzeit 🤗', o: ['Hehe, danke'] },
  ] },
  { id: 'c-water', day: 12, steps: [
    { m: 'question', t: 'Ganz ehrlich: Wann hast du das letzte Mal was getrunken?', o: [{ l: 'Gerade eben!', a: 'Sehr gut! Hydrations-Profi 💧', m: 'cheer' }, { l: 'Uff … weiß nicht', a: 'Dann jetzt! Ich warte … 💧👀', m: 'grumpy' }] },
  ] },
  { id: 'c-window', day: 13, steps: [
    { m: 'calm', t: 'Mach mal ein Fenster auf. Nur für eine Minute.', o: ['Gemacht'] },
    { m: 'starry', t: 'Frische Luft ist wie ein Neustart-Knopf für den Kopf 🌬️ Ich mach das jeden Morgen.', o: ['Fühlt sich gut an'] },
  ] },
  { id: 'c-small-win', day: 17, steps: [
    { m: 'cheer', t: 'Erzähl mir von einer winzigen Sache, die heute geklappt hat.', o: [{ l: 'Ich bin aufgestanden', a: 'Das ist manchmal die schwerste Quest von allen. Stolz! 💪', m: 'starry' }, { l: 'Ich hab gegessen', a: 'Super – dein Körper sagt danke 🍽️', m: 'love' }, { l: 'Ich bin hier', a: 'Und das freut mich am meisten 💛', m: 'love' }] },
  ] },
  { id: 'c-laugh', day: 19, steps: [
    { m: 'wink', t: 'Worüber hast du zuletzt so richtig gelacht?', o: ['Über meine Freunde', 'Über ein Video', 'Weiß nicht mehr'] },
    { m: 'cheer', t: 'Lachen ist wie Sport fürs Herz. Also quasi auch eine Quest 😄 Schau doch mal in deine Kapsel-Sammlung, da ist bestimmt was Lustiges.', o: ['Gute Idee 😂'] },
  ] },
  { id: 'c-courage', day: 25, steps: [
    { m: 'question', t: 'Gibt’s etwas, das du dich schon lange nicht traust?', o: ['Ja …', 'Eigentlich nicht'] },
    { m: 'calm', t: 'Mein Tipp: Mach nur den allerersten Mini-Schritt. Nicht das Ganze. Nur den Anfang. Der Rest kommt oft von allein 🌱', o: ['Ich versuch’s'] },
  ] },
  { id: 'c-sleep-talk', day: 28, steps: [
    { m: 'sleepy', t: '*gähn* Wie hast du eigentlich geschlafen?', o: [{ l: 'Super!', a: 'Yay! Ausgeschlafen ist alles leichter ☀️', m: 'cheer' }, { l: 'Schlecht', a: 'Oh nein. Heute machen wir’s gemütlich – und abends früher ins Bett? 😴', m: 'calm' }, { l: 'Zu kurz', a: 'Dann gönn dir heute vielleicht einen Mini-Mittagsschlaf. Quokka-Style 😴', m: 'sleepy' }] },
  ] },

  // ---------- Neue Gespräche (immer wieder was zu entdecken) ----------
  { id: 'c-pip-bike-2', day: 5, steps: [
    { m: 'jump', t: 'Neuigkeiten von Pip! Er erzählt die Fahrrad-Geschichte jetzt mit Soundeffekten.', o: ['Oh nein 😂', 'Wie klingt das?'] },
    { m: 'wink', t: '„Und dann – KLINGELINGELING – WUSCH – und ich so: HÜPF!“ Er hat dabei einen Busch umgeworfen. Der Busch hat überlebt 🌿', o: [{ l: 'Grüß Pip von mir!', a: 'Mach ich! Er wird dir die Geschichte erzählen wollen. Sei gewarnt 😄', m: 'cheer' }] },
  ] },
  { id: 'c-superpower', day: 6, steps: [
    { m: 'question', t: 'Wenn ich eine Superkraft hätte – was meinst du, welche?', o: [{ l: 'Fliegen', a: 'Ein fliegender Quokka! Die Möwen hätten keine Chance mehr 😤✈️', m: 'starry' }, { l: 'Unsichtbar sein', a: 'Dann könnte ich heimlich Erdbeeren klauen. Moment, das darf ich nicht sagen 🙈', m: 'wink' }, { l: 'Immer gute Laune', a: 'Hab ich schon! Ich bin ein Quokka 😁', m: 'cheer' }] },
    { m: 'love', t: 'Deine Superkraft weiß ich übrigens schon: Du kommst immer wieder zurück, auch wenn’s schwer ist 💛', o: ['🥹'] },
  ] },
  { id: 'c-rain-listen', day: 8, steps: [
    { m: 'calm', t: 'Magst du Regen?', o: [{ l: 'Ja, total gemütlich', a: 'Ich auch! Regentropfen auf Blättern sind wie leise Musik 🌧️', m: 'love' }, { l: 'Nee, nass und kalt', a: 'Verständlich. Ich schüttle mich danach immer wie ein nasser Hund 🐕💦', m: 'grumpy' }] },
    { m: 'starry', t: 'Tipp von mir: Wenn’s das nächste Mal regnet, mach das Fenster kurz auf und hör einfach zu. Eine Minute. Wie Meditation, nur nasser 😄', o: ['Probier ich!'] },
  ] },
  { id: 'c-sing', day: 9, steps: [
    { m: 'wink', t: 'Ich muss dir was gestehen: Ich singe unter der Dusche.', o: ['Was singst du?', 'Quokkas duschen?!'] },
    { m: 'jump', t: 'Hauptsächlich „Erdbeerlied“. Hab ich selbst geschrieben. Es hat nur ein Wort. Rate mal welches 🍓🎤', o: [{ l: 'Erdbeere?', a: 'ERDBEEEEEREEEE 🎶 Du kennst es ja!', m: 'starry' }] },
  ] },
  { id: 'c-compliment', day: 10, steps: [
    { m: 'love', t: 'Darf ich dir ein Kompliment machen?', o: ['Klar 😊', 'Oh, okay…'] },
    { m: 'cheer', t: 'Du gibst dir Mühe. Jeden Tag ein bisschen. Das sieht nicht jeder – aber ich sehe es 💛', o: [{ l: 'Danke, Kora', a: 'Immer gern. Und jetzt du: Sag dir selbst mal was Nettes. Laut! Ich warte 😄', m: 'wink' }] },
  ] },
  { id: 'c-stars', day: 14, steps: [
    { m: 'starry', t: 'Auf Rottnest sieht man nachts SO viele Sterne. Ohne Stadtlicht ist der Himmel voll davon ✨', o: ['Klingt magisch', 'Siehst du hier welche?'] },
    { m: 'calm', t: 'Wenn du heute Abend kurz rausgehst: Schau hoch und such dir einen Stern aus. Das ist dann deiner. Ich hab meinen schon 🌟', o: [{ l: 'Welcher ist deiner?', a: 'Der, der am meisten blinkt. Er zwinkert mir zu 😉', m: 'wink' }] },
  ] },
  { id: 'c-dance-now', day: 16, steps: [
    { m: 'jump', t: 'Spontane Frage: Wann hast du zuletzt getanzt?', o: ['Gerade eben', 'Ewig her', 'Ich tanze nie'] },
    { m: 'starry', t: 'Dann jetzt! Ein Lied, ganz egal wie. Niemand schaut zu. Außer mir, und ich tanze mit 💃🦘', o: [{ l: '*tanzt*', a: 'JAAA! So ein schöner Quokka-Hops! Das zählt als Sport 😄', m: 'jump' }, { l: 'Später vielleicht', a: 'Ich merk mir das! 👀', m: 'wink' }] },
  ] },
  { id: 'c-pip-secret', day: 22, steps: [
    { m: 'question', t: 'Pip hat mir ein Geheimnis erzählt. Willst du’s wissen?', o: ['Jaaa!', 'Darfst du das?'] },
    { m: 'wink', t: 'Pip hat Angst vor Schmetterlingen. Ein uralter, weiser Quokka … und Schmetterlinge 🦋😂', o: [{ l: 'Haha, süß!', a: 'Pssst! Er darf nicht wissen, dass ich’s dir gesagt hab 🤫', m: 'surprised' }] },
  ] },
  { id: 'c-letter-kora', day: 30, steps: [
    { m: 'love', t: 'Ich hab dir was geschrieben. Darf ich’s vorlesen?', o: ['Bitte!'] },
    { m: 'calm', t: '„Liebe Person, die mich jeden Tag besucht: Danke, dass du da bist. Auch an Tagen, an denen du dich nicht stark fühlst. Gerade an denen. Deine Kora.“', o: [{ l: '🥹💛', a: 'Ich hab’s ernst gemeint. Jedes Wort 💛', m: 'love' }] },
  ] },
  { id: 'c-gecko', day: 35, steps: [
    { m: 'surprised', t: 'Heute hat mich ein Gecko angestarrt. Zehn Minuten lang. Ohne zu blinzeln.', o: ['Und dann?', 'Geckos können gar nicht blinzeln!'] },
    { m: 'grumpy', t: 'Dann hab ich zurückgestarrt. Wir sind jetzt Rivalen. Oder Freunde. Ich bin mir noch nicht sicher 🦎👀', o: [{ l: 'Freunde!', a: 'Okay, ich nenn ihn ab jetzt Gerd 🦎', m: 'cheer' }] },
  ] },
  { id: 'c-one-year-ahead', day: 45, steps: [
    { m: 'question', t: 'Wo siehst du dich in einem Jahr?', o: ['Weiter als heute', 'Keine Ahnung', 'Am Strand 🏖️'] },
    { m: 'starry', t: 'Weißt du, was ich glaube? In einem Jahr guckst du zurück und denkst: Wow, das hab ich alles geschafft. Und ich sag dann: Hab ich’s doch gewusst 😎', o: ['Hoffentlich!'] },
  ] },
  { id: 'c-gerd', day: 60, steps: [
    { m: 'jump', t: 'Update zu Gerd dem Gecko!', o: ['Erzähl!'] },
    { m: 'love', t: 'Wir sitzen jetzt jeden Abend zusammen auf einem warmen Stein und schauen den Sonnenuntergang an. Er sagt nie was. Ist trotzdem schön 🦎🌅', o: [{ l: 'Beste Freundschaft', a: 'Ja. Manchmal braucht man keine Worte 💛', m: 'calm' }] },
  ] },
  { id: 'c-100', day: 100, steps: [
    { m: 'starry', t: 'Weißt du, was heute ist? Wir kennen uns schon über 100 Tage! 🎉', o: ['Wirklich?!', 'Das ging schnell'] },
    { m: 'love', t: 'Hundert Tage voller kleiner Quests. Ich bin so froh, dass du mich damals angetippt hast 🥹 Auf die nächsten hundert!', o: [{ l: 'Auf die nächsten hundert! 🥂', a: '*stößt mit einer Erdbeere an* 🍓🥂', m: 'jump' }] },
  ] },
  { id: 'c-pip-visit', day: 150, steps: [
    { m: 'surprised', t: 'Rate mal, wer mir einen Brief geschickt hat … PIP!', o: ['Was schreibt er?'] },
    { m: 'wink', t: '„Liebe Kora, grüß deinen Menschen. Ich hab gehört, dein Mensch ist super. Fast so super wie ich, als ich dem Fahrrad ausgewichen bin.“ 😂', o: [{ l: 'Grüß zurück!', a: 'Mach ich. Er wird stolz sein 🐾', m: 'love' }] },
  ] },
  { id: 'c-year', day: 365, steps: [
    { m: 'starry', t: 'Ein ganzes Jahr. Ein. Ganzes. Jahr. 🎆', o: ['Wow …'] },
    { m: 'love', t: 'Ich hab gezählt: unzählige Punkte, viele gute Tage, ein paar schwere – und du warst jedes Mal wieder da. Du bist meine Lieblingsperson auf der ganzen Welt. Sag’s nicht Pip 🤫💛', o: [{ l: '💛💛💛', a: 'Auf noch ein Jahr, du Held 🦘✨', m: 'jump' }] },
  ] },
];
