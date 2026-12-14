// 🍓 Die Geschichte von „Kora im All“: Wer hat Koras Erdbeeren geklaut?
// Wichtig: Wer der Dieb ist (Garfungle der Zerstörer), erfährt man erst direkt vor dem Kampf in Etappe 3.
//
// Seiten: { img: 'kora:<stimmung>' | 'garf:<bild>', who, text, dark (nur Umriss), shake, btn }
// Belohnung fürs erste Schaffen einer Etappe (Tokens ≈ Punkte): 60 / 100 / 200 🪙

export const STORY_REWARD = { l1: 60, l2: 100, l3: 200 };

export const STORY = {
  intro: [
    { img: 'kora:sad', who: 'Kora', text: '{name} … bist du da? 😢 Ich muss dir was erzählen.' },
    { img: 'kora:sad', who: 'Kora', text: 'Heute Morgen wollte ich an meinen Erdbeer-Vorrat … und er war WEG. Alle. Jede einzelne. 🍓💔' },
    { img: 'kora:grumpy', who: 'Kora', text: 'Jemand hat sie geklaut! Ich weiß nicht viel. Nur dass da so komische … orange Haare lagen. 🧡' },
    { img: 'kora:question', who: 'Kora', text: 'Aber mit deiner Hilfe hab ich die Koordinaten des Diebes geknackt! Irgendwo hinter dem Asteroidengürtel. 📡' },
    { img: 'kora:cheer', who: 'Kora', text: 'Und jetzt haben wir ein Raumschiff! Hilfst du mir, meine Erdbeeren zurückzuholen? 🚀', btn: 'Auf geht’s! 🚀' },
  ],
  l1: {
    name: 'Etappe 1 · Das Diebes-Schiff',
    pre: [
      { img: 'kora:question', who: 'Kora', text: 'Laut den Koordinaten parkt hier ein Schiff des Diebes. Erst durch den Asteroidengürtel – dann schnappen wir es uns!', btn: 'Los! 🚀' },
    ],
    win: [
      { img: 'kora:surprised', who: 'Kora', text: 'Wir haben das Schiff erwischt! Im Laderaum: leere Erdbeer-Kisten. Krümel. Und noch MEHR orange Haare. 🤨' },
      { img: 'kora:question', who: 'Kora', text: 'Im Logbuch steht was von der „Schnurr-Bande“ … Der Dieb hat Komplizen! Die müssen wir als Nächstes finden.', btn: 'Weiter 🕵️' },
    ],
    fail: 'Das Diebes-Schiff ist uns entwischt … nochmal? 🥲',
  },
  l2: {
    name: 'Etappe 2 · Die Komplizen',
    pre: [
      { img: 'kora:grumpy', who: 'Kora', text: 'Da sind sie: die Schnurr-Bande! Seine Komplizen bewachen den Weg zum Boss. Pass auf – die sind zu mehreren!', btn: 'Los! 🚀' },
    ],
    win: [
      { img: 'kora:surprised', who: 'Kora', text: 'Der letzte Komplize hat gequietscht: „Der Boss wartet im Sektor 9 … und er ist SATT.“ 😱' },
      { img: 'kora:question', who: 'Kora', text: 'Satt?! Wer ist dieser Boss? Ich hab ein ganz mieses Gefühl … 🍓', btn: 'Weiter 🕵️' },
    ],
    fail: 'Die Schnurr-Bande war zu viel … wir schaffen das! Nochmal? 💪',
  },
  l3: {
    name: 'Etappe 3 · ???',
    nameDone: 'Etappe 3 · Garfungle der Zerstörer',
    pre: [
      { img: 'kora:question', who: 'Kora', text: 'Sektor 9. Hier irgendwo muss sein Versteck sein … Flieg vorsichtig, {name}. Ich hab Angst. 🫣', btn: 'Los! 🚀' },
    ],
    // kommt mitten in der Etappe, direkt bevor der Boss auftaucht
    boss: [
      { img: 'kora:surprised', who: 'Kora', text: 'Da vorne! Da bewegt sich was … Hallo? Wer ist da?!' },
      { img: 'garf:stand', who: '???', dark: true, text: 'Hmpf. Wer stört mein Verdauungs-Schläfchen?' },
      { img: 'garf:stand', who: 'Garfungle', shake: true, text: 'Ich bin GARFUNGLE … DER ZERSTÖRER! 😾' },
      { img: 'garf:power', who: 'Garfungle', text: 'Deine Erdbeeren? Die waren köstlich. Und du kriegst keine einzige zurück! Miau-ha-ha!' },
      { img: 'kora:grumpy', who: 'Kora', text: 'DAS. WAR. MEIN. VORRAT. {name} – gib alles! 🔥', btn: 'Kämpfen! 🔥' },
    ],
    win: [
      { img: 'garf:dizzy', who: 'Garfungle', text: 'Uff … Sterne … so viele Sterne …' },
      { img: 'kora:surprised', who: 'Kora', text: '{name}, schau! Da hinten in seinem Versteck … Kisten! Voller Erdbeeren! Er hat noch gar nicht alle gefuttert! 🍓🍓🍓' },
      { img: 'garf:eat', who: 'Garfungle', text: 'Hey! Finger weg! Das ist mein Mittagessen … und mein Abendessen … und mein Mitternachtssnack …' },
      { img: 'kora:grumpy', who: 'Kora', text: 'Nix da. {name} – Kanone auf ihn und ab mit ihm ins All! 🚀' },
      { img: 'garf:fly', who: 'Garfungle', shake: true, text: 'Neeeeiiin! Ich komme wieder … nach meinem Schläfchen! 😾💫' },
      { img: 'kora:love', who: 'Kora', text: 'Meine Erdbeeren sind wieder da! Danke, {name} – ohne dich hätte ich das nie geschafft! 💛🍓', btn: 'Ende 🍓' },
    ],
    // 🐱 Nur für Uli: Garfungle ist eigentlich sein Kuscheltier
    winUli: [
      { img: 'garf:dizzy', who: 'Garfungle', text: 'Uff … Sterne … so viele Sterne …' },
      { img: 'garf:stand', who: 'Garfungle', text: 'Moment mal. Wie kann ein Quokka wie du überhaupt so stark sein? Jemand muss dir doch geholfen haben …' },
      { img: 'kora:love', who: 'Kora', text: 'Hat auch jemand! Mein Pilot. Schau ruhig ins Cockpit. 😤' },
      { img: 'pet:sit-look', who: 'Garfungle', text: 'Diese Haare … dieser Blick … das kann nicht sein … ULI?!' },
      { img: 'pet:sit-bored', who: 'Garfungle', text: 'Uli … ich hätte nicht gedacht, dass ich dich jemals wiedersehe. Seit du weg bist, war es so leer hier oben …' },
      { img: 'garf:lazy', who: 'Garfungle', text: 'Es tut mir leid. Wirklich. Mir war langweilig, ich war allein, und die Erdbeeren haben so gut gerochen … das war nicht okay, Kora.' },
      { img: 'kora:surprised', who: 'Kora', text: 'Moment … ihr KENNT euch?!' },
      { img: 'pet:sit-happy', who: 'Garfungle', text: 'Ich mach’s wieder gut, Kora. Ich pflanze dir ganz, ganz viele Erdbeeren. Versprochen! Aber nur … wenn ich bei Uli bleiben darf.' },
      { img: 'kora:question', who: 'Kora', text: 'Hmm … ganz viele? Und du gießt sie auch jeden Tag?' },
      { img: 'pet:sleep-happy', who: 'Garfungle', text: 'Jeden Tag. Zwischen meinen Nickerchen. Ehrenwort. Prrr …' },
      { img: 'kora:love', who: 'Kora', text: 'Na gut, Frieden! Uli, du hast jetzt einen neuen alten Mitbewohner. Streichel ihn mal! 💛🍓', btn: 'Willkommen, Garfungle 🐱' },
    ],
    fail: 'Garfungle ist zu stark … aber wir geben nicht auf! Nochmal? 😤',
  },
};
