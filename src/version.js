// 🎉 Version, Änderungen und „Was ist neu?“
//
// Wer Kora schon vor 1.0 benutzt hat, sieht das einmal groß (mit Konfetti und Geschenk:
// Abzeichen „Kora 1.0“ + Erfolg „Von Anfang an“ aus der Geschenk-Stufe). Wer neu dazukommt,
// bekommt beides still mit – für die ist ja eh alles neu.
import { confetti } from './fx.js';

export const VERSION = '1.2.0';
export const MAJOR = '1.0';
const BASE = import.meta.env.BASE_URL;

// Einträge: [Symbol, Titel, Beschreibung, optional: wohin „Ansehen ›“ führt]
export const CHANGELOG = [
  {
    v: '1.2',
    when: 'Dezember 2026',
    title: 'Kora wird übersichtlicher',
    items: [
      ['🌅', 'Dein Tag', 'Ganz oben auf der Startseite: wie weit du heute bist und drei Quests, die Kora für dich aussucht – sie lernt, was du wann machst. Ein Tipp und abgehakt', '#/'],
      ['🔥', 'Deine Serie', 'Du siehst jetzt jeden Tag, wie viele Tage du schon dran bist – nicht erst, wenn sie reißt', '#/'],
      ['🎉', 'Tagesziel-Moment', 'Knackst du dein Tagesziel, feiert Kora mit dir – mit kleinem Rückblick auf deinen Tag'],
      ['🎯', 'Fast geschafft', 'Im Profil stehen oben die drei Erfolge, denen du am nächsten bist. Einstellungen und Statistik sind direkt darüber', '#/profil'],
      ['✏️', 'Aufgeräumte Quests', '„Ausblenden“ steht nicht mehr unter jeder Karte – tipp oben auf „Anpassen“, wenn du was aussortieren willst', '#/quests'],
      ['✍️', 'Kora fragt', 'Im Journal gibt’s jeden Tag drei Fragen zum Losschreiben', '#/journal'],
      ['🏒', 'Elli: Eishockey & mehr', 'Main Quest „Besser im Eishockey“, Volleyball, bewusst ausruhen, Selbstliebe, Töpfern, Führerschein & Job – und Kora kennt jetzt deine Musik', '#/quests'],
    ],
  },
  {
    v: '1.1',
    when: 'Dezember 2026',
    title: 'Neue Leute, Eingabefelder & genauere Interessen',
    items: [
      ['📦', 'Zeitkapsel 2030', 'Leg eine Nachricht und bis zu 3 Bilder hinein – bis 31.12. kannst du immer weiterschreiben. Am 1.1.2030 öffnet sie sich für alle'],
      ['📨', 'Missionen für Freunde', 'Schick jemandem eine eigene Quest und zahl die Belohnung aus deinen Tokens – so viel du willst, solange du genug hast', '#/quests'],
      ['🌦️', 'Wetter-Kora', 'Kora kennt das Wetter in Magdeburg und hat jeden Tag eine passende Wetter-Quest (nicht für Henna & Elli in Florida)'],
      ['☁️', 'Fotos sind sicher', 'Deine Fotos des Tages werden verschlüsselt in der Cloud gesichert und kommen auf einem neuen Handy automatisch zurück. Geteilte Fotos werden nicht mehr gelöscht', '#/einstellungen'],
      ['🚭', 'Detox Tag für Tag', 'Vape-Detox jetzt mit echter Serie am Stück bis 180 Tage. Maggie: Rauchfrei durch 2027 mit Jahres-Kalender, Comeback-Bonus und Craving-SOS bei Kora', '#/quests'],
      ['💕', 'Paar-Quests', 'Quests für dich und deinen Schatz – Hanna & Jesse, Maggie & Karli, Charly & Jannik, Alina & Theo', '#/quests'],
      ['📚', 'Hanna: Jesses Bücher', 'Neue Main Quest – 11 Bände Chainsaw Man und vier Bücher aus Jesses Regal', '#/quests'],
      ['💎', 'Maggie: Ab nach Platin', 'TFT-Main-Quest jetzt bis Platin, neue Main Quest Examen-Notizen, Skincare, Abspülen, Yoga und Sparen als tägliche Quests – und Kora ist lieb zu dir 💛', '#/quests'],
      ['🥇', 'Stimme & Gitarre (Maggie)', 'Stimmübungen, Gitarre und kurz zur Ruhe kommen – mit TFT-Tipps bei Kora', '#/quests'],
      ['🏋️‍♀️', 'Gym-Queen (Maggie)', 'Wochenziel fürs Gym, Wochen-Serie und Etappen bis 150 Besuche', '#/quests'],
      ['🔗', 'Handy + PC verbinden', 'Dein Profil auf mehreren Geräten: am PC deinen Namen wählen, Code eingeben – fertig. Kora gleicht alles automatisch ab', '#/einstellungen'],
      ['🔐', 'Dein Profil gehört nur dir', 'Jedes Profil gibt es nur einmal, und Kora sichert deinen Stand automatisch. Mit deinem Code holst du alles auf ein neues Handy', '#/einstellungen'],
      ['🎪', 'Crew-Quests', 'JugendFEIER-Quests und Gruppen-Challenges mit deinen Leuten', '#/quests'],
      ['💜', 'Kora kennt die Gruppe', 'Frag sie „Erzähl was über die Crew“ – sie kennt alle 👥'],
      ['👋', 'Fünf Neue in der Crew', 'Rebecca, Maggie, Henna, Luna und Elli sind dabei – mit eigenen Quests und eigener Kora', '#/freunde'],
      ['🏁', 'Neue Main Quests', 'Vape-Detox (Maggie & Charly), Sportlicher werden (Henna), Kreativ dranbleiben (Elli)', '#/quests'],
      ['🎯', 'Genauere Interessen', 'Unter jedem Bereich gibt’s jetzt Unterkategorien – z. B. Kunst → Zeichnen, Basteln, Fotografie. Deine Angebote passen dadurch besser', 'interests'],
      ['💪', 'So viele du schaffst', 'Bei Muskelversagen trägst du ein, wie viele es waren. Neuer Rekord = +5 P extra, dein Rekord steht auf der Karte', '#/sport'],
      ['📅', 'Monatsziel in zwei Schritten', 'Erst Ziel festlegen (Tag X von 28 auf der Karte), am Ende bei Kora bestätigen', '#/quests'],
      ['✍️', 'Schreib-Quests', 'Ideen, Pläne und „Drei gute Dinge“ schreibst du direkt in ein Textfeld – landet auch im Journal', '#/journal'],
      ['🎨', 'Aufgeräumter Shop', 'Zusammengehöriges liegt im Test-Design auf einer Fläche', '#/kapseln'],
    ],
  },
  {
    v: '1.0',
    when: 'Dezember 2026',
    title: 'Das große Update',
    items: [
      ['🎲', 'Lass uns was machen', 'Würdest du eher, Glückskekse, Komplimente und Gute-Nacht-Geschichten mit Kora'],
      ['🧘', 'Kurz durchatmen', 'Drei Atemübungen mit Kora – einmal am Tag +5 P'],
      ['📊', 'Statistik', '12-Wochen-Kalender, deine Wochentage, Kategorien, Lieblings-Quests und Rekorde'],
      ['📽️', 'Jahresrückblick', 'Dein Jahr mit Kora als Story – mit Andenken'],
      ['🥞', 'Pfannkuchen-Turm', 'Neues Spiel! Stapeln, Erdbeeren sammeln, nicht umkippen'],
      ['🤝', 'Team-Wochenziel', 'Alle sammeln zusammen – schafft ihr’s, gibt’s Tokens für jeden'],
      ['🎆', 'Silvester', 'Feuerwerk mit Countdown, Neujahrs-Glückstaler und Vorsätze mit Kora'],
      ['🏆', '9 neue Erfolge', 'Für Atmen, Glückskekse, Geschichten, Vorsätze, Teamwork und mehr'],
      ['💬', 'Mehr Kora', '17 neue Gespräche, 11 neue Fragen, neue Witze, Rätsel und Quokka-Fakten'],
    ],
  },
  {
    v: '0.x',
    when: 'Die Anfänge',
    title: 'So fing alles an',
    items: [
      ['🦘', 'Kora', 'Quests, Punkte, Level, Ränge und tägliche Angebote'],
      ['🎰', 'Kapseln & Shop', 'Sammeln, tauschen, Abzeichen und Ringe'],
      ['🎮', 'Spiele', 'Beerenjagd, Memory, Hüpfrennen, Möwen-Alarm und Kora im All'],
      ['👋', 'Freunde', 'Scoreboard, Tagesfotos, Reaktionen und Nachrichten über Kora'],
    ],
  },
];

// Update-Log: neuester Eintrag schon gesehen?
export const LOG_V = CHANGELOG[0].v;
export const logUnseen = (state) => state.seenLog !== LOG_V;

// Schon vor 1.0 dabei? (Punkte an einem Tag vor heute)
export function whatsNewDue(state, today) {
  if (state.seenVersion === MAJOR) return false;
  return Object.keys(state.history || {}).some((d) => d < today);
}

let el = null;
const itemHtml = ([i, t, d, go]) =>
  `<li><span class="wn-icon">${i}</span><span><strong>${t}</strong><small>${d}</small>${go ? `<button class="wn-link" data-wn="go" data-go="${go}">Ansehen ›</button>` : ''}</span></li>`;
export const whatsNewOpen = () => !!el;

// gift: true → mit Geschenk-Knopf · onClose(claimed) · onGo(ziel): „Ansehen ›“ angetippt
export function openWhatsNew({ gift = false, onClose, onGo } = {}) {
  if (el) return;
  const cur = gift ? CHANGELOG.find((c) => c.v === MAJOR) : CHANGELOG[0];
  const old = CHANGELOG.filter((c) => c !== cur);
  el = document.createElement('div');
  el.className = 'wn';
  el.innerHTML = `
    <div class="wn-sheet" role="dialog" aria-modal="true" aria-label="Was ist neu in Kora ${cur.v}">
      <button class="wn-x" data-wn="close" aria-label="Schließen">×</button>
      <div class="wn-hero">
        <img src="${BASE}kora/starry.webp" alt="" />
        <span class="wn-ver">${cur.v}</span>
      </div>
      <h2>${gift ? `Kora ${cur.v} ist da! 🎉` : `Was ist neu in ${cur.v}?`}</h2>
      <p class="wn-sub">${gift ? 'Das größte Update bisher – Jesse und ich haben richtig durchgezogen. Schau mal:' : cur.title}</p>
      <ul class="wn-list">
        ${cur.items.map(itemHtml).join('')}
      </ul>
      ${
        gift
          ? `<div class="wn-gift">
               <span>🎁</span>
               <span><strong>Mein Geschenk zu 1.0</strong><small>Abzeichen „Kora 1.0“ 🎉 + Erfolg „Von Anfang an“</small></span>
             </div>
             <button class="set-btn wn-go" data-wn="claim">🎉 Auspacken!</button>`
          : `${old
              .map(
                (o) => `<h3 class="wn-old">${o.v} · ${o.when}</h3>
                  <ul class="wn-list is-old">${o.items.map(itemHtml).join('')}</ul>`
              )
              .join('')}
             <button class="set-btn wn-go" data-wn="close">Schließen</button>`
      }
    </div>`;
  document.body.appendChild(el);
  document.body.classList.add('wn-open');
  requestAnimationFrame(() => el?.classList.add('is-in'));
  if (gift) setTimeout(() => el && confetti({ count: 120, duration: 2600 }), 350);
  const close = (claimed) => {
    if (!el) return;
    const node = el;
    el = null;
    node.classList.remove('is-in');
    document.body.classList.remove('wn-open');
    setTimeout(() => node.remove(), 250);
    onClose?.(claimed);
  };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-wn]');
    if (b?.dataset.wn === 'claim') {
      confetti({ count: 220, duration: 3800 });
      navigator.vibrate?.([30, 40, 60]);
      return close(true);
    }
    if (b?.dataset.wn === 'go') {
      close(false);
      return onGo?.(b.dataset.go);
    }
    if (b?.dataset.wn === 'close' || e.target === el) close(false);
  });
}
