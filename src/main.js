import { categories, activeCategories } from './categories.js';
import { checkAchievements, achievementToast, setTitle } from './achievements.js';
import { mountGarf, hydrateProfileGarf } from './garf-pet.js';
import { hydrateProfileMj } from './mj-profile.js';
import { applyTd, afterTdRender, tdOn, tdHome, tdLabel, tdMode, TD_NEXT, tdToast, hyToast, hyOn, hyTop } from './td.js';
import { p3On, p3Top, p3Dock, p3Toast } from './persona.js';
import { khOn, khTop, khDock, khToast } from './kh.js';
import { mountMiniJesse, setMjHooks, mjInterject, mjInterjectHtml, mjDialogHead, mjAction, mjEvent, faceSrc, mjArrive, mjRevealDue, mjRevealClaim } from './minijesse.js';
import { openSpace, thanksTime } from './game.js';
import { tabBar, questsView, profileView, TABS, setInstallEvent, runInstall } from './views.js';
import { journalTab, cal, shiftMonth, ownWords } from './journal.js';
import { savePhoto, loadPhoto, deletePhoto, shrinkImage, hydratePhotos, forgetPhotoUrl } from './photos.js';
import { backupPhoto, backupSweep, deleteBackup } from './backup.js';
import { missionAction } from './missions.js';
import { capsuleCard, openCapsule } from './zeitkapsel.js';
import { rotCard, openRot } from './rotjagd.js';
import { taskById, timerPoints, taskFull, variantState } from './tasks.js';
import {
  loadState,
  saveState,
  dayKey,
  dayPoints,
  todayPoints,
  addEntry,
  removeEntry,
  entriesToday,
  timerRemaining,
  formatMs,
  saveDraft,
  exportData,
  parseBackup,
  restoreState,
  requestPersistentStorage,
} from './store.js';
import { renderRing } from './ring.js';
import { categoryView, timerBanner, toggleQuestEdit } from './quests.js';
import { koraHome, koraBubble, koraImg, koraReaction, FULL_BODY, isFullBody } from './kora.js';
import { DIALOGS } from './dialogs.js';
import { startTutorial, tutorialOpen } from './tutorial.js';
import { openSheet, closeSheet, sheetOpen, sheetClick, cosUse, applyPalette } from './shop.js';
import { setRelayTarget } from './relay.js';
import { findSecret, secretToast, poke, pokeHtml, ringTap, strawberryRain, typedWord, berries } from './secrets.js';
import { levelInfo } from './level.js';
import { esc, newId } from './util.js';
import { ob, onboardingView, resetOnboarding, ONBOARDING_LAST, EDIT_LAST } from './onboarding.js';
import { ensureOffers, generateOffers, logDecision, offerById } from './offers.js';
import { offerCard } from './offer-card.js';
import { settingsView } from './personal.js';
import { gatePassed, gateView, gateInput, gateCheck } from './gate.js';
import { debugAllowed, adminAllowed, debugTap, debugView, debugBanner, isImitating, startImitation, stopImitation, setFakeDays, simDays, simFillToday, simNextQuest, simMainStep, simAutoStep, simReset } from './debug.js';
import { capsulesView, capsuleAction, capsuleSubmit, hydrateCapsules } from './capsules.js';
import { PROFILES, profileFor, mainQuests, mainStepDone, mainDoneCount, oneTimeQuests } from './profiles.js';
import { schedulePush, sharePhoto, unsharePhoto, removeMe, loadProfiles, cache as cloudCache } from './cloud.js';
import { ensureClaim, claimOnStart, recoverWithCode, restoreReleased, recoverError, scheduleBackup, flushBackup, getClaim, openCodeSheet, openTakenSheet, renewCode, releaseProfile, acct, profileKey, syncNow, onRemoteState, unlinkDevice } from './account.js';
import { friendsView, hydrateFriends, friendsAction, claimTeam } from './friends.js';
import { tradeAction, homeInbox, syncInbox } from './trade.js';
import { adminView, hydrateAdmin, adminChange, adminSubmit, koraNotesCard, koraNoteDone, resetAdminProfiles } from './admin.js';
import { rescueCard, streakAction } from './streak.js';
import { enablePush, disablePush, syncPush } from './push.js';
import { gameCard, openGame, GAME_POINTS } from './game.js';
import { countdownSection, countdownAction, countdownSubmit } from './countdowns.js';
import { applyTheme, themeAction } from './themes.js';
import { applyBackground, bgAction, xmasGiftCard, xmasGiftReady, openXmasGift, XMAS_GIFT } from './events.js';
import { openBreathe, breathedToday, BREATHE_POINTS, BREATHE_TASK } from './breathe.js';
import { statsView } from './stats.js';
import { recapCard, openRecap, yearRange, ensureYearBase, YEAR_BADGES } from './recap.js';
import { whatsNewDue, openWhatsNew, whatsNewOpen, MAJOR, LOG_V, logUnseen } from './version.js';
import { newYearCard, openNewYearShow, nyGiftReady, NEWYEAR_GIFT, resAskDue, resYear, resItems, resCheckDue, resCheckClaim } from './newyear.js';
import { grantKoraBadge } from './shop.js';
import { tiktokAction } from './tiktok.js';
import { detoxAction } from './detox.js';
import { loadWeather, WX_POINTS, WX_TASK, wxDone, weatherOff } from './weather.js';
import { gymAction } from './gym.js';
import { confetti } from './fx.js';
import { todayCard, todayNext, goalRecap } from './today.js';

const START_GIFT = 200; // Tokens zum Start – zwei Kapseln
let revealing = false; // Aufdeck-Animation nur einmal abspielen

const app = document.getElementById('app');
const toast = document.getElementById('toast');
const dialogEl = document.getElementById('dialog');
const nav = document.createElement('div');
nav.id = 'nav';
document.body.append(nav);

// Startseite: Kora + Daily Offer + Punkte-Kreis
function homeView(state) {
  // 🎨 Test-Design „Klar“: Kopf „Heute“, Tageskarte, Kennzahlen, Kora, Angebote, Spiele, Countdowns
  if (!isImitating() && tdOn(state))
    return `
    ${timerBanner(state)}
    ${tdHome(state, renderRing(state))}
    ${['hell', 'dunkel'].includes(tdMode(state)) ? todayNext(state) : ''}
    ${koraBubble(koraHome(state))}
    ${koraNotesCard(state)}
    ${capsuleCard(state)}
    ${rotCard(state)}
    ${xmasGiftCard(state)}
    ${newYearCard(state)}
    ${recapCard(state)}
    ${rescueCard(state)}
    ${homeInbox(state)}
    ${offerCard(state, { revealing })}
    ${tdLabel('Spielen')}
    ${gameCard(state)}
    ${countdownSection(state)}
  `;
  // 🌅 Standard: zuerst „Dein Tag“ (Kreis, Serie, Als Nächstes) – dann Kora und alles andere
  return `
    ${timerBanner(state)}
    ${todayCard(state, renderRing(state))}
    ${koraBubble(koraHome(state))}
    ${koraNotesCard(state)}
    ${rescueCard(state)}
    ${homeInbox(state)}
    ${capsuleCard(state)}
    ${rotCard(state)}
    ${xmasGiftCard(state)}
    ${newYearCard(state)}
    ${recapCard(state)}
    ${offerCard(state, { revealing })}
    ${countdownSection(state)}
    ${gameCard(state)}
  `;
}

// ---------- Datensicherung ----------

async function exportBackup() {
  const name = `kora-sicherung-${dayKey()}.json`;
  const blob = new Blob([exportData()], { type: 'application/json' });
  const file = new File([blob], name, { type: 'application/json' });
  // iPhone: Teilen-Menü (In „Dateien“ sichern, AirDrop, an sich selbst schicken …)
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Kora-Sicherung' });
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }
  // Sonst: normal herunterladen
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

async function importBackup(fileInput) {
  const file = fileInput.files?.[0];
  fileInput.value = '';
  if (!file) return;
  try {
    const restored = parseBackup(await file.text());
    if (!confirm('Sicherung laden? Die aktuellen Daten auf diesem Handy werden dabei ersetzt.')) return;
    restoreState(restored);
    render();
    showToast('<strong>Sicherung geladen!</strong> Willkommen zurück 🌿', { mood: 'love' });
  } catch (err) {
    showToast(err.message, { mood: 'sad' });
  }
}

let activeTimer = null;
let editingProfile = false; // Name/Ziel nachträglich ändern

function render() {
  const state = loadState();
  // 🗡️ Zelda-, 🌙 Persona- & 🗝️ Kingdom-Design: gekaufte Farbschemata, Hintergründe & Kategorie-Farben gelten dort nicht
  const p3 = !isImitating() && p3On(state);
  const kh = !isImitating() && khOn(state);
  const plain = isImitating() || hyOn(state) || p3 || kh;
  applyTheme(plain ? null : state);
  applyBackground(plain ? null : state);
  applyPalette(plain ? null : state);
  applyTd(state, { imitating: isImitating() }); // 🎨 Test-Design „Klar“ (nur Jesse)
  activeTimer = state.timer;
  // Türsteher-Fragen vor allem anderen (nur beim allerersten Mal)
  if (!gatePassed()) {
    app.innerHTML = gateView();
    nav.innerHTML = '';
    mountGarf(null);
    mountMiniJesse(null);
    document.body.classList.add('is-onboarding');
    return;
  }
  if (!state.name || editingProfile) {
    if (ob.step === 1 && cloudCache.profiles == null && !profilesAsked) {
      profilesAsked = true;
      loadProfiles().then(() => ob.step === 1 && !ob.claim && render());
    }
    app.innerHTML = onboardingView();
    nav.innerHTML = '';
    mountGarf(null);
    mountMiniJesse(null);
    document.body.classList.add('is-onboarding');
    return;
  }
  document.body.classList.remove('is-onboarding');
  if (ensureOffers(state)) saveState(state); // neuer Tag → neue Angebote
  if (!isImitating() && ensureYearBase(state)) saveState(state); // 📽️ Quests pro Jahr zählen (Jahresrückblick)
  // 🏆 Neue Erfolge freischalten (beim Imitieren nie)
  if (!isImitating()) {
    const fresh = checkAchievements(state);
    if (fresh.length) {
      saveState(state);
      setTimeout(() => showToast(achievementToast(fresh), { mood: 'starry' }), 600);
    }
  }
  const id = location.hash.replace('#/', '');
  const category = activeCategories(state).find((c) => c.id === id);
  const pages = { quests: questsView, journal: journalTab, kapseln: capsulesView, freunde: friendsView, profil: profileView, einstellungen: settingsView, statistik: statsView };
  if (debugAllowed(state)) {
    pages.debug = (s) => debugView(s, { autoOn: !!simTimer });
    if (adminAllowed(state)) pages.admin = adminView;
  }
  let tab = 'home';
  if (category) {
    app.innerHTML = categoryView(state, category);
    tab = 'quests';
  } else if (pages[id]) {
    app.innerHTML = pages[id](state);
    tab = id === 'einstellungen' || id === 'debug' || id === 'admin' || id === 'statistik' ? 'profil' : id;
  } else {
    app.innerHTML = homeView(state);
  }
  if (!isImitating() && hyOn(state)) app.insertAdjacentHTML('afterbegin', hyTop(state, tab));
  if (p3) app.insertAdjacentHTML('afterbegin', p3Top(state)); // 🌙 Guthaben + Datum mit Mondphase
  const route = category ? category.id : id || 'home';
  if (kh) app.insertAdjacentHTML('afterbegin', khTop(state, route)); // 🗝️ Welt & Ort + Tokens
  if (isImitating()) app.insertAdjacentHTML('afterbegin', debugBanner(state));
  nav.innerHTML = tabBar(tab, state) + (p3 ? p3Dock(route) : '') + (kh ? khDock(route, state) : '');
  afterTdRender(id || 'home', state);
  mountGarf(state, { off: isImitating() }); // 🐱 Ulis Garfungle liegt auf der Leiste
  revealing = false;
  hydratePhotos(app);
  hydrateCapsules(app, render);
  hydrateFriends(app, render);
  hydrateProfileGarf(document);
  hydrateProfileMj(document);
  mountMiniJesse(state, { off: isImitating() }); // 🧑 Mini-Jesse (Hanna / Simulation)
  hydrateAdmin(app, render);
  // Eigenen Stand fürs Scoreboard hochladen (nur wenn sich was geändert hat; beim Imitieren nie)
  if (!isImitating()) {
    scheduleBackup(state); // ☁️ kompletter Stand → Cloud (nur eigenes, beanspruchtes Profil)
    schedulePush(state);
    syncPush(state); // Erinnerungs-Einstellungen + Tagesziel geschafft?
    // Geschenke abholen, Tauschangebote + Reaktionen prüfen (höchstens 1× pro Minute)
    syncInbox(render, showToast);
  }
  // Allererster Start → erst das Tutorial (Geschenk + Begrüßung kommen danach)
  if (tutorialOpen()) return;
  if (!isImitating()) accountCheck(state);
  // 🍓 Wer die Mission schon vor dem Dankeschön geschafft hat, bekommt es auch (irgendwann später)
  if (state.spaceStory?.l3 && !state.spaceThanksAt && !isImitating()) {
    state.spaceThanksAt = thanksTime();
    saveState(state);
  }
  // 🍓 Kora meldet sich: „Jemand hat meine Erdbeeren geklaut!“ (öffnet Kora im All mit der Geschichte)
  if (tab === 'home' && state.tutorial !== 'pending' && state.koraMet && !state.spaceStory?.intro && state.spaceAsked !== dayKey() && !isImitating() && !dialogEl.classList.contains('is-open')) {
    state.spaceAsked = dayKey();
    saveState(state);
    setTimeout(() => {
      if (!dialogEl.classList.contains('is-open') && !document.querySelector('.game') && !location.hash.replace('#/', '')) openSpace(loadState(), { onReward: gameReward });
    }, 900);
    return;
  }
  if (tab === 'home' && state.tutorial === 'pending' && !isImitating() && !dialogEl.classList.contains('is-open')) {
    setTimeout(() => {
      if (!tutorialOpen() && !dialogEl.classList.contains('is-open') && !location.hash.replace('#/', '') && loadState().tutorial === 'pending') runTutorial();
    }, 700);
    return;
  }
  // Start-Geschenk: Kora schenkt jedem einmal 100 Tokens für den Kapselautomaten
  // (startGift = schon geschenkte Menge; altes "true" = 100 → bekommt den Rest nachgeliefert)
  const gifted = state.startGift === true ? 100 : Number(state.startGift) || 0;
  if (gifted < START_GIFT) {
    const add = START_GIFT - gifted;
    state.startGift = START_GIFT;
    state.tokens = (state.tokens || 0) + add;
    saveState(state);
    setTimeout(
      () => showToast(`<strong>🎁 Geschenk von mir!</strong> +${add} 🪙 – damit kannst du gleich an den Kapselautomaten`, { mood: 'love' }),
      3800
    );
  }
  // Persönliche Begrüßung von Kora – einmal pro Profil, auf der Startseite
  const profile = profileFor(state);
  const key = state.name.trim().toLowerCase();
  if (tab === 'home' && profile?.intro && !state.introsSeen.includes(key) && !dialogEl.classList.contains('is-open')) {
    // Erst merken, wenn der Dialog wirklich aufgeht (falls die App vorher neu lädt)
    setTimeout(() => {
      const s = loadState();
      if (s.introsSeen.includes(key) || dialogEl.classList.contains('is-open') || location.hash.replace('#/', '')) return;
      s.introsSeen.push(key);
      saveState(s);
      openDialog(profile.intro);
    }, 600);
    return;
  }
  // 🧑 Mini-Jesse zieht ein: Kora beichtet den geklauten Schrumpfstrahler (einmal, auf der Startseite)
  if (tab === 'home' && mjRevealDue(state) && !isImitating() && !dialogEl.classList.contains('is-open')) {
    setTimeout(() => {
      if (!mjRevealDue(loadState()) || dialogEl.classList.contains('is-open') || document.querySelector('.game') || location.hash.replace('#/', '')) return;
      mjRevealClaim();
      openDialog('mjReveal1');
    }, 900);
    return;
  }
  // 🎉 Kora 1.0: einmal „Was ist neu?“ mit Geschenk (wer neu dazukommt, bekommt’s still)
  if (!isImitating() && state.seenVersion !== MAJOR && state.tutorial !== 'pending') {
    if (!whatsNewDue(state, dayKey())) {
      grantV1(state);
      saveState(state);
    } else if (tab === 'home' && !dialogEl.classList.contains('is-open')) {
      setTimeout(() => {
        const s = loadState();
        if (s.seenVersion === MAJOR || whatsNewOpen() || dialogEl.classList.contains('is-open') || document.querySelector('.game, .fw-show, .recap, .breathe, .tour') || location.hash.replace('#/', '')) return;
        openWhatsNew({
          gift: true,
          onClose: () => {
            const s2 = loadState();
            grantV1(s2);
            s2.seenLog = LOG_V; // das neueste Update-Log nicht gleich hinterher
            saveState(s2);
            render();
          },
        });
      }, 900);
      return;
    }
  }
  // 📋 Update-Log: wer schon länger dabei ist, sieht es einmal (Neue bekommen es still)
  if (!isImitating() && state.seenVersion === MAJOR && logUnseen(state) && state.tutorial !== 'pending') {
    if (!whatsNewDue({ ...state, seenVersion: null }, dayKey())) {
      state.seenLog = LOG_V;
      saveState(state);
    } else if (tab === 'home' && !dialogEl.classList.contains('is-open')) {
      setTimeout(() => {
        const s = loadState();
        if (!logUnseen(s) || whatsNewOpen() || dialogEl.classList.contains('is-open') || document.querySelector('.game, .fw-show, .recap, .breathe, .tour') || location.hash.replace('#/', '')) return;
        openLog();
      }, 900);
      return;
    }
  }
  // 🎯 Monats-Check der Vorsätze (Feb–Dez, in den ersten 10 Tagen, einmal pro Monat)
  if (tab === 'home' && !isImitating() && resCheckDue(state) && !dialogEl.classList.contains('is-open')) {
    setTimeout(() => {
      const s = loadState();
      if (!resCheckDue(s) || dialogEl.classList.contains('is-open') || document.querySelector('.game, .fw-show, .recap, .breathe') || location.hash.replace('#/', '')) return;
      resCheckClaim(s);
      saveState(s);
      openDialog('resCheck');
    }, 1200);
    return;
  }
  // Soziales zum ersten Mal geöffnet → Kora fragt nach Social Media
  if (category?.id === 'soziales' && state.socialMedia == null && !dialogEl.classList.contains('is-open')) {
    setTimeout(() => openDialog('socialAsk'), 350);
  }
}

// ---------- Foto des Tages ----------

async function addPhoto(input) {
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  try {
    const blob = await shrinkImage(file);
    const day = dayKey();
    await savePhoto(day, blob);
    forgetPhotoUrl(day);
    const state = loadState();
    if (!state.photoDays.includes(day)) state.photoDays.push(day);
    if (state.photoSafe?.[day]) delete state.photoSafe[day]; // neues Bild → neu sichern
    saveState(state);
    if (!isImitating()) backupPhoto(day, blob).then((ok) => ok && render());
    if (state.sharePhotos && !isImitating()) sharePhoto(state, day, blob).catch(() => showToast('Foto gespeichert – Teilen klappt gerade nicht (offline?)', { mood: 'sad' }));
    const task = taskById('foto');
    if (!taskFull(task, entriesToday(state))) {
      award(state, { task: 'foto', cat: 'leben', variant: 0, label: task.name, points: task.variants[0].points });
    } else {
      saveState(state);
      render();
    }
  } catch {
    showToast('Das Foto konnte nicht gespeichert werden 😕', { mood: 'sad' });
  }
}

async function removePhoto() {
  if (!confirm('Foto des Tages entfernen? Die Punkte dafür werden abgezogen.')) return;
  const day = dayKey();
  await deletePhoto(day).catch(() => {});
  forgetPhotoUrl(day);
  if (!isImitating()) {
    unsharePhoto(day).catch(() => {});
    deleteBackup(day).catch(() => {});
  }
  const state = loadState();
  state.photoDays = state.photoDays.filter((d) => d !== day);
  const entry = entriesToday(state).find((e) => e.task === 'foto');
  if (entry) removeEntry(state, entry.id);
  else saveState(state);
  render();
}

// ---------- Teilen mit der Gruppe (Freunde-Seite) ----------

async function shareToggle(action, on) {
  const state = loadState();
  if (isImitating()) {
    showToast('Beim Imitieren wird nichts geteilt 🛠️', { mood: 'wink' });
    render();
    return;
  }
  if (action === 'share-score') {
    state.shareScore = on;
    saveState(state);
    if (!on) await removeMe().catch(() => {});
    render();
    showToast(on ? '<strong>Du bist im Scoreboard!</strong> 🏆' : 'Du bist jetzt unsichtbar 🫥', { mood: on ? 'happy' : 'wink' });
    return;
  }
  state.sharePhotos = on;
  saveState(state);
  try {
    if (on) {
      // Heutiges Foto (falls schon da) gleich mitteilen
      const day = dayKey();
      const blob = state.photoDays.includes(day) ? await loadPhoto(day) : null;
      if (blob) await sharePhoto(state, day, blob);
      showToast('<strong>Tagesfotos werden geteilt</strong> 📸', { mood: 'love' });
    } else {
      await unsharePhoto();
      showToast('Deine geteilten Fotos sind wieder weg', { mood: 'wink' });
    }
  } catch {
    showToast('Hat gerade nicht geklappt – bist du online?', { mood: 'sad' });
  }
  render();
}

// ---------- Eigenes Profilbild ----------

// Quadratisch zuschneiden, auf 256 px verkleinern, als kleine Daten-URL speichern
async function setAvatar(input) {
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  try {
    const bmp = await createImageBitmap(file);
    const side = Math.min(bmp.width, bmp.height);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    canvas.getContext('2d').drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, 256, 256);
    const state = loadState();
    state.avatarData = canvas.toDataURL('image/jpeg', 0.82);
    state.avatarOff = false;
    saveState(state);
    render();
    showToast('<strong>Neues Profilbild!</strong> Steht dir 😍', { mood: 'love' });
  } catch {
    showToast('Das Bild konnte nicht geladen werden 😕', { mood: 'sad' });
  }
}

// ---------- Daily Offer ----------

function offerAction(action, id) {
  const state = loadState();
  const offers = state.offers;
  if (!offers || offers.day !== dayKey()) return render();
  const entry = offers.items.find((i) => i.id === id);
  switch (action) {
    case 'offer-reveal':
      offers.revealed = true;
      revealing = true;
      saveState(state);
      render();
      return;
    case 'offer-accept':
      if (!entry || entry.status !== 'open') return;
      entry.status = 'accepted';
      logDecision(state, id, 'a');
      saveState(state);
      render();
      showToast(`<strong>Angenommen!</strong> ${offerById(id).title} – ich glaub an dich 💪`, { mood: 'cheer' });
      return;
    case 'offer-drop':
      if (!entry || entry.status !== 'accepted') return;
      entry.status = 'open';
      saveState(state);
      render();
      return;
    case 'offer-done': {
      if (!entry || entry.status !== 'accepted') return;
      const o = offerById(id);
      const data = { task: `offer:${id}`, cat: o.cat, variant: 0, label: `Daily Offer · ${o.title}` };
      const done = (s) => {
        const it = s.offers?.items?.find((i) => i.id === id);
        if (!it || it.status !== 'accepted') return null;
        it.status = 'done';
        return s;
      };
      if (o.count) {
        const rec = state.records?.[`offer:${id}`];
        askForm({
          text: o.count.label,
          field: { type: 'number', unit: o.count.unit, max: o.count.max, step: o.count.step, placeholder: rec ? `Rekord: ${fmtNum(rec)}` : '' },
          onSubmit: (n) => {
            const s2 = done(loadState());
            if (s2) awardCount(s2, o.count, `offer:${id}`, o.points, data)(n);
          },
        });
        return;
      }
      if (o.input) {
        askForm({
          mood: 'starry',
          text: o.input.label,
          field: { rows: o.input.rows, placeholder: o.input.placeholder },
          button: `✓ Fertig · +${o.points}`,
          onSubmit: (t) => {
            const s2 = done(loadState());
            if (!s2) return;
            noteToJournal(s2, `${o.icon} ${o.title}`, t);
            award(s2, { ...data, points: o.points });
          },
        });
        return;
      }
      entry.status = 'done';
      award(state, { ...data, points: o.points });
      return;
    }
    case 'offer-reroll': {
      if (offers.rerolled || offers.items.some((i) => i.status !== 'open')) return;
      const old = offers.items.map((i) => i.id);
      old.forEach((oid) => logDecision(state, oid, 'd'));
      offers.rerolled = true;
      offers.items = generateOffers(state, old);
      revealing = true;
      saveState(state);
      render();
      showToast('Okay! Hier sind drei ganz andere 🎲', { mood: 'wink' });
    }
  }
}

// Aus einem Kora-Dialog heraus etwas in der App auslösen
// 🎉 1.0-Geschenk: Abzeichen + Merker (der Erfolg „Von Anfang an“ schaltet sich danach frei)
// 📋 Update-Log: als gesehen merken · „Ansehen ›“ springt an die Stelle, wo’s neu ist
function markLogSeen() {
  const s = loadState();
  if (s.seenLog === LOG_V) return;
  s.seenLog = LOG_V;
  saveState(s);
  render();
}
function openLog() {
  openWhatsNew({
    onClose: markLogSeen,
    onGo: (go) => {
      markLogSeen();
      if (go === 'interests') DIALOG_ACTIONS['edit-interests']();
      else location.hash = go;
    },
  });
}
function grantV1(s) {
  s.seenVersion = MAJOR;
  s.v1 = true;
  grantKoraBadge(s, 'kora1');
}

// 🎆 Silvester-/Neujahrs-Feuerwerk (Glückstaler am 1.–3.1. einmal; danach fragt Kora nach Vorsätzen)
function nyShowNow() {
  openNewYearShow({
    gift: () => {
      if (isImitating()) return 0;
      const s = loadState();
      if (!nyGiftReady(s)) return 0;
      s.tokens = (s.tokens || 0) + NEWYEAR_GIFT; // nur Tokens – keine Punkte, kein Level
      s.nyGift = new Date().getFullYear();
      saveState(s);
      return NEWYEAR_GIFT;
    },
    onClose: () => {
      render();
      const s = loadState();
      if (isImitating() || !resAskDue(s) || dialogEl.classList.contains('is-open')) return;
      s.resAsked = resYear();
      saveState(s);
      setTimeout(() => openDialog('resAsk'), 300);
    },
  });
}

const DIALOG_ACTIONS = {
  tutorial: () => runTutorial(),
  rain: () => strawberryRain(),
  mjArrive: () => mjArrive(), // 🧑 Mini-Jesse kommt in den Bildschirm
  breathe: () => breatheNow(),
  // 🌦️ Wetter-Quest erledigt (einmal am Tag)
  wxQuest: () => {
    if (isImitating()) return;
    const s = loadState();
    if (wxDone(s) || weatherOff(s)) return;
    s.wxDone = dayKey();
    award(s, { task: WX_TASK, cat: 'leben', variant: 0, label: '🌦️ Wetter-Quest', points: WX_POINTS });
  },
  nyShow: () => nyShowNow(),
  'edit-interests': () => {
    resetOnboarding(loadState(), 2);
    editingProfile = true;
    render();
    window.scrollTo(0, 0);
  },
};

// 🧘 Kurz durchatmen: erste Übung am Tag → +5 P (Leben); gezählt wird jede fertige Übung
function breatheNow() {
  openBreathe({
    onDone: () => {
      if (isImitating()) return;
      const s = loadState();
      s.breaths = (s.breaths || 0) + 1;
      if (!breathedToday(s)) award(s, { task: BREATHE_TASK, cat: 'leben', label: 'Kurz durchgeatmet mit Kora', points: BREATHE_POINTS });
      else {
        saveState(s);
        render();
      }
    },
  });
}

// Geheimnis gefunden → Tokens + Toast (nur beim ersten Mal)
function secretFound(id) {
  if (isImitating()) return;
  const s = loadState();
  if (!findSecret(s, id)) return;
  saveState(s);
  setTimeout(() => showToast(secretToast(s), { mood: 'wink' }), 400);
}

// Geheimnis 8 am Handy: jede 🍓 in Koras Text ist antippbar (sieht man nicht)
function berryTap() {
  strawberryRain();
  secretFound('strawberry');
}

// Tutorial (immer auf der Startseite)
function runTutorial() {
  if (tutorialOpen()) return;
  if (location.hash.replace('#/', '')) location.hash = '#/';
  render();
  window.scrollTo(0, 0);
  startTutorial(() => {
    const s = loadState();
    s.tutorial = 'done';
    saveState(s);
    render();
  });
}

// ---------- Rückmeldung unten (mit Kora) ----------

let toastTimeout;
function showToast(html, { entryId, mood = 'neutral' } = {}) {
  toast.innerHTML = `
    <span class="toast-kora">${koraImg(mood, 40)}</span>
    <span class="toast-text">${html}</span>
    ${entryId ? `<button data-entry="${entryId}">Rückgängig</button>` : ''}`;
  toast.classList.add('is-visible');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('is-visible'), entryId ? 5000 : 3500);
}

function hideToast() {
  toast.classList.remove('is-visible');
}

// Punkte vergeben, neu zeichnen, Rückmeldung (inkl. Level-up)
function award(state, data) {
  const before = levelInfo(state.totalPoints).level;
  const goalBefore = todayPoints(state) >= state.dailyGoal;
  const entry = addEntry(state, data);
  const after = levelInfo(state.totalPoints).level;
  render();
  // 🧑 Mini-Jesse freut sich mit (Level-up > Tagesziel > normale Punkte)
  const goalNow = !goalBefore && todayPoints(state) >= state.dailyGoal;
  setTimeout(() => mjEvent(after > before ? 'level' : goalNow ? 'goal' : 'points', after > before ? after : entry.points), 400);
  // 🎉 Tagesziel geknackt → einmal am Tag ein richtiger Moment statt nur einer Meldung
  if (goalNow && !isImitating() && state.goalParty !== dayKey()) {
    state.goalParty = dayKey();
    saveState(state);
    setTimeout(celebrateGoal, 1100);
  }
  if (after > before) {
    showToast(`<strong>Level ${after} erreicht! 🎉</strong> +${entry.points} P · ${esc(entry.label)}`, {
      entryId: entry.id,
      mood: 'starry',
    });
  } else {
    const r = koraReaction(entry.id, state);
    const capped = entry.tok < entry.points ? `<br /><small>🪙 Token-Limit für heute erreicht${entry.tok ? ` (+${entry.tok} 🪙)` : ''} – Punkte gibt’s trotzdem!</small>` : '';
    showToast(`<strong>${r.text}</strong> +${entry.points} P · ${esc(entry.label)}${capped}`, {
      entryId: entry.id,
      mood: r.mood,
    });
  }
}

// Tagesziel-Moment: Konfetti + Kora mit kleinem Tagesrückblick (wartet, bis kein Dialog/Spiel offen ist)
function celebrateGoal(tries = 0) {
  if (dialogEl.classList.contains('is-open') || document.querySelector('.game, .tour, .fw-show, .recap, .breathe') || tutorialOpen()) {
    if (tries < 40) setTimeout(() => celebrateGoal(tries + 1), 1500);
    return;
  }
  const s = loadState();
  if (todayPoints(s) < s.dailyGoal) return; // inzwischen rückgängig gemacht
  DIALOGS.__goal = {
    mood: 'starry',
    text: goalRecap(s),
    options: [
      { label: '🎉 Danke, Kora!', close: true },
      { label: '📊 Meine Statistik', go: '#/statistik' },
    ],
  };
  openDialog('__goal');
  dialogEl.querySelector('.dlg-sheet')?.classList.add('is-goal');
  confetti();
}

// ---------- Eingaben bei Quests (Zahl, Text, Ziel) ----------
// Kora fragt im Dialog nach – mit Eingabefeld. onSubmit(wert) erledigt den Rest.
const RECORD_BONUS = 5;
const fmtNum = (n) => String(n).replace('.', ',');
function parseNum(raw, f) {
  const n = Number(String(raw || '').trim().replace(',', '.'));
  if (!Number.isFinite(n) || n < (f.min ?? 0) || n > (f.max ?? 9999)) return null;
  const step = f.step || 1;
  const v = Math.round(n / step) * step;
  return step >= 1 && v < 1 ? null : v;
}
function askForm({ mood = 'question', text, field, button = '✓ Eintragen', onSubmit }) {
  const isNum = field.type === 'number';
  const inp = isNum
    ? `<span class="dlg-num"><input class="dlg-input" data-dlg-input type="text" inputmode="${(field.step || 1) < 1 ? 'decimal' : 'numeric'}" autocomplete="off" placeholder="${esc(field.placeholder || '')}" /><em>${esc(field.unit || '')}</em></span>`
    : `<textarea class="dlg-input" data-dlg-input rows="${field.rows || 2}" maxlength="${field.max || 800}" placeholder="${esc(field.placeholder || '')}">${esc(field.value || '')}</textarea>`;
  DIALOGS.__form = {
    mood,
    text: `${esc(text)}${inp}`,
    options: [
      {
        label: button,
        run: (raw) => {
          const v = isNum ? parseNum(raw, field) : String(raw || '').trim().slice(0, field.max || 800);
          if (v === null || v === '') return null; // leer/ungültig → Feld wackelt
          return onSubmit(v) === false ? null : true;
        },
      },
      { label: 'Abbrechen', close: true },
    ],
  };
  openDialog('__form');
  setTimeout(() => dialogEl.querySelector('[data-dlg-input]')?.focus(), 60);
}
// Kurze Ja/Nein-Frage von Kora (z. B. „Ziel wirklich geschafft?“)
function askConfirm({ mood = 'question', text, yes, no = 'Noch nicht', onYes }) {
  DIALOGS.__confirm = { mood, text: esc(text), options: [{ label: yes, run: () => (onYes(), true) }, { label: no, close: true }] };
  openDialog('__confirm');
}
// 🎯 Ziel festlegen (Schritt 1 einer Ziel-Quest) – Punkte gibt’s erst beim Bestätigen
function askGoal(q, current = '') {
  askForm({
    mood: 'starry',
    text: q.goal.label,
    field: { rows: 2, placeholder: q.goal.placeholder, value: current, max: 200 },
    button: current ? '💾 Ziel ändern' : '🎯 Ziel festlegen',
    onSubmit: (t) => {
      const s = loadState();
      const old = s.questGoals?.[q.id];
      s.questGoals = { ...(s.questGoals || {}), [q.id]: { text: t, day: old?.day || dayKey() } };
      saveState(s);
      render();
      showToast(`<strong>🎯 Ziel steht!</strong> ${q.goal.days ? `In ${q.goal.days} Tagen frag ich nach – ` : ''}abhaken, sobald du’s geschafft hast`, { mood: 'cheer' });
    },
  });
}
// Zahl eintragen → Punkte (mit Rekord). c = count-Angabe der Quest/des Angebots
function awardCount(s, c, key, base, data) {
  return (n) => {
    let pts = c.points ? c.points(n, s) : base;
    let extra = c.note ? c.note(n, s) : '';
    if (c.record !== false) {
      const prev = s.records?.[key] || 0;
      if (n > prev) {
        s.records = { ...(s.records || {}), [key]: n };
        if (prev) {
          pts += RECORD_BONUS;
          extra = `🏆 Rekord! (vorher ${fmtNum(prev)})`;
        }
      }
    }
    c.save?.(n, s);
    award(s, { ...data, label: `${data.label} · ${fmtNum(n)} ${c.unit}${extra ? ` · ${extra}` : ''}`, points: pts, amount: n });
  };
}
// Text (z. B. 5 Ideen) zusätzlich im Journal ablegen, damit man ihn wiederfindet
function noteToJournal(s, title, text) {
  s.journal.push({ id: newId(), t: Date.now(), day: dayKey(), text: `${title}\n${text}` });
}
const daysSince = (day) => Math.max(0, Math.round((new Date(dayKey()) - new Date(day)) / 864e5));

// ---------- Dialoge mit Kora ----------

let dialogOptions = null;
let dialogId = null;

setMjHooks({ openDialog: (id) => openDialog(id) });

function openDialog(id) {
  const node = DIALOGS[id];
  if (!node) return closeDialog();
  const state = loadState();
  const ctx = {};
  dialogId = id;
  // Schritt muss erst was laden (z. B. wer in der Gruppe ist) → danach nochmal zeigen
  const waiting = node.wait?.(state);
  if (waiting) waiting.finally(() => dialogId === id && dialogEl.classList.contains('is-open') && openDialog(id));
  node.prepare?.(state, ctx);
  const val = (v) => (typeof v === 'function' ? v(state, ctx) : v);
  const mood = val(node.mood) || 'neutral';
  const isMJ = node.who === 'jesse';
  const text = val(node.text);
  const inter = isMJ || isImitating() ? null : mjInterject(id, String(text), mood, state);
  dialogOptions = val(node.options);
  dialogEl.innerHTML = `
    <div class="dlg-backdrop" data-dlg-close></div>
    <div class="dlg-sheet${isMJ ? ' is-mj' : ''}" role="dialog" aria-modal="true" aria-label="Gespräch mit ${isMJ ? 'Jesse' : 'Kora'}">
      <button class="dlg-x" data-dlg-close aria-label="Schließen">×</button>
      ${
        isMJ
          ? mjDialogHead(val(node.face))
          : `<div class="dlg-kora ${isFullBody(mood) ? 'is-full' : ''}">${koraImg(mood, isFullBody(mood) ? 170 : 130)}</div>
      <span class="kora-name">Kora</span>`
      }
      <p class="dlg-text">${berries(text)}</p>
      ${inter ? mjInterjectHtml(inter) : ''}
      <div class="dlg-options">
        ${dialogOptions.map((o, i) => `<button class="dlg-opt" data-opt="${i}">${o.label}</button>`).join('')}
      </div>
    </div>`;
  dialogEl.classList.add('is-open');
  document.body.classList.add('dlg-open');
}

function closeDialog() {
  dialogId = null;
  dialogEl.classList.remove('is-open');
  document.body.classList.remove('dlg-open');
  dialogOptions = null;
  render();
}

dialogEl.addEventListener('click', (e) => {
  if (e.target.closest('[data-dlg-close]')) return closeDialog();
  if (e.target.closest('.berry')) return berryTap();
  // Mini-Jesse im Dialog pieksen
  const mjFace = e.target.closest('.dlg-mj');
  if (mjFace) {
    const im = mjFace.querySelector('img');
    const before = im.getAttribute('src');
    im.setAttribute('src', faceSrc(['pout', 'laugh', 'annoyed', 'wink', 'cat', 'surprised'][Math.floor(Math.random() * 6)]));
    mjFace.classList.remove('is-poked');
    void mjFace.offsetWidth;
    mjFace.classList.add('is-poked');
    clearTimeout(mjFace._t);
    mjFace._t = setTimeout(() => im.setAttribute('src', before), 1400);
    return;
  }
  // Kora pieksen 👉🦘
  const face = e.target.closest('.dlg-kora');
  if (face) {
    const p = poke();
    face.classList.remove('is-poked');
    void face.offsetWidth;
    face.classList.add('is-poked');
    if (p) {
      face.innerHTML = pokeHtml(p);
      face.classList.toggle('is-full', p.mood === 'stand');
      dialogEl.querySelector('.dlg-text').innerHTML = p.text;
      if (p.secret) secretFound(p.secret);
    }
    return;
  }
  const btn = e.target.closest('[data-opt]');
  if (!btn || !dialogOptions) return;
  const o = dialogOptions[Number(btn.dataset.opt)];
  // Mit Eingabefeld + Warten (z. B. Nachricht an Kora übergeben)
  if (o.run) {
    const input = dialogEl.querySelector('[data-dlg-input]');
    const opts = dialogEl.querySelectorAll('.dlg-opt');
    opts.forEach((b) => (b.disabled = true));
    const label = btn.innerHTML;
    btn.innerHTML = '🦘 …';
    Promise.resolve(o.run(input ? input.value : '')).then((next) => {
      if (next === true) return closeDialog(); // fertig (z. B. Eingabe bei einer Quest)
      if (next) return openDialog(next);
      opts.forEach((b) => (b.disabled = false));
      btn.innerHTML = label;
      input?.classList.remove('is-shake');
      void input?.offsetWidth;
      input?.classList.add('is-shake');
      input?.focus();
    });
    return;
  }
  if (o.set) {
    const s = loadState();
    o.set(s);
    saveState(s);
  }
  if (o.secret) secretFound(o.secret);
  if (o.go) {
    const sameRoute = location.hash === o.go;
    location.hash = o.go;
    closeDialog();
    if (!sameRoute) window.scrollTo(0, 0);
    return;
  }
  if (o.close) return closeDialog();
  if (o.action) {
    closeDialog();
    DIALOG_ACTIONS[o.action]?.();
    return;
  }
  openDialog(typeof o.next === 'function' ? o.next(loadState()) : o.next);
});

// Kaufbestätigung (liegt außerhalb von #app)
document.addEventListener('click', (e) => {
  if (!e.target.closest('.shop-sheet')) return;
  if (e.target.closest('[data-action="backup-export"]')) return exportBackup();
  sheetClick(e, {
    render,
    showToast,
    imitating: isImitating(),
    capsuleDraw: (id) => capsuleAction({ dataset: { action: 'capsule-draw', machine: id === 'draw2' ? '2' : '1' } }, { render, showToast }),
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && sheetOpen()) closeSheet();
  if (e.key === 'Escape' && dialogEl.classList.contains('is-open')) closeDialog();
  // PC: Geheimwörter tippen
  if (!e.target.closest?.('input, textarea, select, [contenteditable]') && !e.ctrlKey && !e.metaKey && typedWord(e.key) === 'strawberry') {
    strawberryRain();
    secretFound('strawberry');
  }
  // PC: Zifferntasten 1–6 springen zwischen den Seiten
  if (e.ctrlKey || e.metaKey || e.altKey || dialogEl.classList.contains('is-open')) return;
  if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
  if (document.body.classList.contains('is-onboarding') || document.body.classList.contains('game-open') || tutorialOpen()) return;
  const tab = TABS[Number(e.key) - 1];
  if (tab) location.hash = tab.href;
});

// PC: "Als App installieren" (Chrome / Edge)
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  setInstallEvent(e);
  if (nav.innerHTML) render();
});
window.addEventListener('appinstalled', () => {
  setInstallEvent(null);
  if (nav.innerHTML) render();
  showToast('Kora ist jetzt auf deinem PC installiert 💻🎉', { mood: 'love' });
});
nav.addEventListener('click', async (e) => {
  // 🗝️ Reaktionsbefehl „Spielen“ im Kingdom-Design sitzt unten in der Leiste
  if (e.target.closest('[data-action="game-open"]')) return openGame(loadState(), { onReward: gameReward });
  if (!e.target.closest('[data-action="pc-install"]')) return;
  await runInstall();
  render();
});

toast.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-entry]');
  if (!btn) return;
  removeEntry(loadState(), btn.dataset.entry);
  hideToast();
  render();
});

// ---------- Klicks in der App ----------

// ---------- Debug (nur Jesse) ----------

// ▶️ Auto-Lauf im Debug-Menü (nur beim Imitieren): jede Sekunde ein simulierter Tag
let simTimer = null;
function stopSim() {
  clearInterval(simTimer);
  simTimer = null;
}
function startSim() {
  stopSim();
  simTimer = setInterval(() => {
    if (!isImitating()) return stopSim();
    const s = loadState();
    simAutoStep(s);
    render();
  }, 1000);
}

function debugAction(btn) {
  const state = loadState();
  if (!debugAllowed(state)) return;
  const imit = isImitating();
  const done = (html, mood = 'wink') => {
    render();
    if (html) showToast(html, { mood });
  };
  switch (btn.dataset.action) {
    case 'debug-as':
      stopSim();
      startImitation(btn.dataset.name);
      location.hash = '#/';
      render();
      showToast(`<strong>🛠️ Du bist jetzt ${esc(loadState().name)}</strong> – oben geht’s zurück`, { mood: 'wink' });
      return;
    case 'debug-stop':
      stopSim();
      stopImitation();
      location.hash = '#/profil';
      render();
      showToast(`<strong>Willkommen zurück, ${esc(loadState().name)}!</strong> Alles wie vorher 🌿`, { mood: 'cheer' });
      return;
    case 'debug-days':
      setFakeDays(Number(btn.dataset.days));
      return done();
    case 'debug-intro':
      state.introsSeen = state.introsSeen.filter((n) => n !== state.name.trim().toLowerCase());
      state.seenSpecials = [];
      saveState(state);
      location.hash = '#/';
      render();
      return;
    case 'debug-tokens':
      state.tokens += 500;
      saveState(state);
      return done('<strong>+500 🪙</strong>', 'starry');
  }
  // ⏩ Ab hier: nur beim Imitieren – Jesses echte Daten werden nie vorgespult
  if (!imit) return;
  switch (btn.dataset.action) {
    case 'debug-sim': {
      const n = Number(btn.dataset.n) || 1;
      const pts = simDays(state, n);
      return done(`<strong>⏩ +${n} Tag${n > 1 ? 'e' : ''}</strong> · +${pts} P`);
    }
    case 'debug-fill': {
      const pts = simFillToday(state);
      return done(pts ? `<strong>⭕ Kreis voll</strong> · +${pts} P` : 'Heute ist der Kreis schon voll');
    }
    case 'debug-quest': {
      const q = simNextQuest(state);
      return done(q ? `<strong>✅ ${esc(q.title)}</strong> · +${q.points} P` : 'Keine offene Quest – erst Tage vorspulen', q ? 'cheer' : 'question');
    }
    case 'debug-main': {
      const r = simMainStep(state, btn.dataset.main);
      return done(r ? `<strong>🏆 ${esc(r.step.label)}</strong> · +${r.step.points} P` : 'Keine offene Main-Etappe', r ? 'starry' : 'question');
    }
    case 'debug-auto':
      if (simTimer) stopSim();
      else startSim();
      return done(simTimer ? '<strong>▶️ Auto-Lauf</strong> – tippe nochmal zum Stoppen' : '⏸️ Auto-Lauf gestoppt');
    case 'debug-reset':
      if (!confirm(`${state.name} komplett neu starten?`)) return;
      stopSim();
      simReset(state.name.trim().toLowerCase());
      return done(`<strong>🔄 ${esc(state.name)} neu gestartet</strong>`);
  }
}

// ---------- 🔒 Profil: beanspruchen, sichern, zurückholen ----------

let profilesAsked = false;
let accBusy = false;
let accTakenAsked = false;
async function accountCheck(state) {
  if (accBusy || document.querySelector('.wn') || dialogEl.classList.contains('is-open')) return;
  accBusy = true;
  const before = JSON.stringify([getClaim()?.ok, getClaim()?.name, acct.supported]);
  const r = await ensureClaim(state).catch(() => null);
  accBusy = false;
  const s = loadState();
  if (profileKey(s.name) !== profileKey(state.name) || isImitating() || document.querySelector('.wn')) return;
  if (r === 'code') {
    openCodeSheet({ name: s.name, code: getClaim().code, onClose: render });
    return;
  }
  if ((r === 'taken' || r === 'stale') && !accTakenAsked) {
    accTakenAsked = true;
    openTakenSheet({ name: s.name, stale: r === 'stale', onRestored: accRestored });
    return;
  }
  syncNow(); // 🔄 gleich beim Start mit den anderen Geräten abgleichen
  // Admin/Debug hängen am Profil → neu zeichnen, wenn sich was geändert hat
  if (before !== JSON.stringify([getClaim()?.ok, getClaim()?.name, acct.supported])) render();
}
function accRestored(res) {
  // Verbunden → Stand aus der Cloud übernehmen (gleicher Stand auf allen Geräten)
  if (res?.state) restoreState({ ...res.state, tutorial: res.state.tutorial === 'pending' ? undefined : res.state.tutorial });
  render();
  showToast('<strong>🔗 Verbunden!</strong> Dieses Gerät hat jetzt denselben Stand wie deine anderen – und bleibt automatisch abgeglichen.', { mood: 'cheer' });
}

// 🔄 Ein anderes Gerät hat was geändert → neu zeichnen (nicht mitten im Tippen)
let syncToastAt = 0;
onRemoteState((st, info = {}) => {
  if (info.stale) {
    accTakenAsked = false;
    accountCheck(loadState());
    return;
  }
  const typing = document.activeElement?.matches('input, textarea');
  if (!typing && !document.querySelector('.wn') && !dialogEl.classList.contains('is-open')) render();
  if (info.fromRemote && Date.now() - syncToastAt > 10 * 60e3) {
    syncToastAt = Date.now();
    showToast('<strong>🔄 Abgeglichen</strong> mit deinem anderen Gerät', { mood: 'wink' });
  }
});
setInterval(() => {
  if (!document.hidden && !isImitating()) syncNow();
}, 30000);

// Name-Schritt beim Start: Profil auf dem Server beanspruchen (oder zurückholen)
async function obClaim() {
  if (ob.busy) return;
  const name = ob.name.trim().slice(0, 20);
  ob.secret = app.querySelector('[data-ob-secret]')?.value ?? ob.secret;
  ob.busy = true;
  ob.err = '';
  render();
  let res;
  if (ob.claim?.status === 'taken') res = await recoverWithCode(name, ob.secret);
  else if (ob.claim?.status === 'needpass') res = await restoreReleased(profileKey(name), ob.secret);
  else res = await claimOnStart(name);
  ob.busy = false;
  const st = res.status;
  if (st === 'restored') return finishRestore(res.state);
  if (st === 'taken') ob.claim = { status: 'taken' };
  else if (st === 'needpass' || st === 'wrongpass') {
    if (st === 'wrongpass') ob.err = 'Das Passwort stimmt nicht 🙈';
    ob.claim = { status: 'needpass' };
  } else if (st === 'wrong' || st === 'locked' || (st === 'offline' && ob.claim)) ob.err = recoverError(st);
  else {
    // ok / offline beim ersten Versuch → ganz normal weiter (offline: wird beim nächsten Start nachgeholt)
    ob.claim = null;
    ob.secret = '';
    ob.step += 1;
    window.scrollTo(0, 0);
  }
  render();
}

// Alter Stand ist zurück → direkt in die App
function finishRestore(saved) {
  restoreState({ ...saved, tutorial: saved.tutorial === 'pending' ? undefined : saved.tutorial });
  ob.claim = null;
  ob.secret = '';
  editingProfile = false;
  location.hash = '#/';
  render();
  window.scrollTo(0, 0);
  showToast(`<strong>Willkommen zurück, ${esc(saved.name || '')}!</strong> Alles wieder da 💛`, { mood: 'love' });
}

// ---------- Erster Start ----------

function onboardingClick(btn) {
  switch (btn.dataset.ob) {
    case 'name': {
      ob.name = btn.dataset.name;
      ob.custom = false;
      // Bekannte Person → passende Interessen schon vorauswählen
      const p = PROFILES[ob.name.toLowerCase()];
      if (p?.interests && !ob.editing && !ob.interests.length) ob.interests = [...p.interests];
      break;
    }
    case 'custom':
      if (!ob.custom) ob.name = '';
      ob.custom = true;
      render();
      app.querySelector('[data-ob-name]')?.focus();
      return;
    case 'goal':
      ob.goal = Number(btn.dataset.goal);
      break;
    case 'interest': {
      // Oberbegriff aus → seine Unterkategorien gehen mit
      const id = btn.dataset.interest;
      ob.interests = ob.interests.includes(id) ? ob.interests.filter((x) => x !== id && !x.startsWith(id + '.')) : [...ob.interests, id];
      break;
    }
    case 'interest-sub': {
      // Unterkategorie an → Oberbegriff kommt automatisch mit
      const id = btn.dataset.interest;
      const main = id.split('.')[0];
      if (ob.interests.includes(id)) ob.interests = ob.interests.filter((x) => x !== id);
      else ob.interests = [...new Set([...ob.interests, main, id])];
      break;
    }
    case 'back':
      if (editingProfile && ob.step <= 2) {
        editingProfile = false;
      } else {
        ob.step = Math.max(0, ob.step - 1);
      }
      break;
    case 'claim-back':
      ob.claim = null;
      ob.err = '';
      ob.secret = '';
      break;
    case 'claim-skip':
      ob.claim = null;
      ob.err = '';
      ob.secret = '';
      ob.step += 1;
      break;
    case 'next': {
      if (ob.step === 1 && !ob.name.trim()) return;
      if (ob.step === 1) {
        obClaim();
        return;
      }
      // Beim Ändern: nach dem Ziel direkt speichern
      const finish = ob.step === ONBOARDING_LAST || (editingProfile && ob.step === EDIT_LAST);
      if (!finish) {
        ob.step += 1;
        break;
      }
      const state = loadState();
      const wasNew = !state.name;
      state.name = ob.name.trim().slice(0, 20);
      state.dailyGoal = ob.goal;
      const interestsChanged = JSON.stringify(state.interests || []) !== JSON.stringify(ob.interests);
      state.interests = [...ob.interests];
      // Neue Interessen → heutige Angebote neu zusammenstellen (solange noch nichts angenommen ist)
      if (interestsChanged && state.offers && !state.offers.items.some((i) => i.status !== 'open')) {
        state.offers.items = generateOffers(state);
      }
      state.koraMet = true; // Kora hat sich im Start-Menü vorgestellt
      const prof = profileFor(state);
      if (wasNew && prof && prof.socialMedia != null && state.socialMedia == null) state.socialMedia = prof.socialMedia;
      if (wasNew) {
        state.tutorial = 'pending'; // Kora zeigt gleich die App
        state.relayIntro = true; // kommt im Tutorial vor
      }
      saveState(state);
      editingProfile = false;
      if (wasNew) location.hash = '#/';
      render();
      window.scrollTo(0, 0);
      showToast(wasNew ? `<strong>Los geht’s, ${esc(state.name)}!</strong> Ich bin hier oben, wenn du mich brauchst 🌿` : '<strong>Gespeichert!</strong>', {
        mood: wasNew ? 'cheer' : 'wink',
      });
      return;
    }
  }
  render();
  if (btn.dataset.ob === 'next' || btn.dataset.ob === 'back') window.scrollTo(0, 0);
}

app.addEventListener('click', (e) => {
  // Geheimes Debug-Menü: 5× auf „Interessen“ in den Einstellungen
  if (e.target.closest('[data-debug-tap]') && debugTap(loadState())) {
    location.hash = '#/debug';
    showToast('<strong>🛠️ Debug-Menü</strong> – psst, nur für dich', { mood: 'wink' });
    return;
  }
  const obBtn = e.target.closest('[data-ob]');
  if (obBtn) {
    onboardingClick(obBtn);
    return;
  }
  if (e.target.closest('.berry')) return berryTap();
  const ring = e.target.closest('.ring');
  if (ring) {
    ring.classList.remove('is-boop');
    void ring.offsetWidth;
    ring.classList.add('is-boop');
    if (ringTap()) {
      ring.classList.add('is-spinning');
      setTimeout(() => ring.classList.remove('is-spinning'), 1300);
      secretFound('spin');
    }
    return;
  }
  const talk = e.target.closest('[data-dialog]');
  if (talk) {
    openDialog(talk.dataset.dialog);
    return;
  }
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  if (btn.dataset.action.startsWith('debug-')) {
    debugAction(btn);
    return;
  }
  if (btn.dataset.action === 'kora-note-reply') {
    const s = loadState();
    const n = (s.koraNotes || [])[0];
    if (n?.from) {
      setRelayTarget(n.from, n.fromId);
      koraNoteDone(s);
      saveState(s);
      render();
      openDialog('relayWrite');
    }
    return;
  }
  if (btn.dataset.action === 'tutorial') {
    runTutorial();
    return;
  }
  if (btn.dataset.action === 'kora-note-ok') {
    const s = loadState();
    koraNoteDone(s);
    saveState(s);
    render();
    return;
  }
  if (btn.dataset.action === 'whats-new') {
    openLog();
    return;
  }
  if (btn.dataset.action === 'ny-show') {
    nyShowNow();
    return;
  }
  if (btn.dataset.action === 'res-open') {
    if (isImitating()) return;
    openDialog(resItems(loadState()).length ? 'resList' : 'resAsk');
    return;
  }
  if (btn.dataset.action === 'xmas-gift') {
    if (isImitating()) return;
    openXmasGift(() => {
      const s = loadState();
      if (!xmasGiftReady(s)) return;
      s.tokens += XMAS_GIFT; // nur Tokens – keine Punkte, kein Level
      s.xmasGift = new Date().getFullYear();
      saveState(s);
      render();
    });
    return;
  }
  if (btn.dataset.action === 'shop-ask') {
    openSheet(btn.dataset.kind, btn.dataset.id, btn.dataset.gift ? 'gift' : 'buy');
    return;
  }
  if (btn.dataset.action.startsWith('mj-')) {
    if (!isImitating()) mjAction(btn, { render, openDialog });
    return;
  }
  if (btn.dataset.action === 'hy-toggle') {
    if (isImitating()) return;
    const s = loadState();
    s.hyrule = !s.hyrule;
    if (s.hyrule) s.p3 = s.kh = false;
    saveState(s);
    render();
    showToast(hyToast(s), { mood: 'wink' });
    return;
  }
  if (btn.dataset.action === 'p3-toggle') {
    if (isImitating()) return;
    const s = loadState();
    s.p3 = !s.p3;
    if (s.p3) s.hyrule = s.kh = false;
    saveState(s);
    render();
    showToast(p3Toast(s), { mood: 'wink' });
    return;
  }
  if (btn.dataset.action === 'kh-toggle') {
    if (isImitating()) return;
    const s = loadState();
    s.kh = !s.kh;
    if (s.kh) s.hyrule = s.p3 = false;
    saveState(s);
    render();
    showToast(khToast(s), { mood: 'wink' });
    return;
  }
  if (btn.dataset.action === 'td-toggle') {
    if (isImitating()) return;
    const s = loadState();
    s.tdMode = TD_NEXT[tdMode(s)];
    delete s.ui3Off; // alter Schalter vom vorigen Entwurf
    saveState(s);
    render();
    showToast(tdToast(s), { mood: 'wink' });
    return;
  }
  if (btn.dataset.action === 'sim-uli') {
    if (isImitating()) return;
    const s = loadState();
    s.simUli = !s.simUli;
    saveState(s);
    render();
    showToast(s.simUli ? '🐱 So sehen die anderen später Ulis Profil – nur du siehst das gerade.' : '🐱 Uli-Simulation aus', { mood: 'wink' });
    return;
  }
  if (btn.dataset.action === 'title-set') {
    if (isImitating()) return;
    const s = loadState();
    const msg = setTitle(s, btn.dataset.id);
    if (!msg) return;
    saveState(s);
    render();
    showToast(msg, { mood: 'wink' });
    return;
  }
  if (btn.dataset.action === 'cos-use') {
    if (isImitating()) return;
    const s = loadState();
    const r = cosUse(s, btn.dataset.kind, btn.dataset.id);
    if (!r) return;
    saveState(s);
    render();
    if (r.msg) showToast(r.msg, { mood: 'starry' });
    return;
  }
  if (btn.dataset.action.startsWith('bg-')) {
    if (isImitating()) return;
    const s = loadState();
    const msg = bgAction(btn.dataset.action, btn.dataset.bg, s);
    if (msg) {
      saveState(s);
      render();
      showToast(msg, { mood: 'starry' });
    }
    return;
  }
  if (btn.dataset.action.startsWith('theme-')) {
    if (isImitating()) return;
    const s = loadState();
    const msg = themeAction(btn.dataset.action, btn.dataset.theme, s);
    if (msg) {
      saveState(s);
      render();
      showToast(msg, { mood: 'starry' });
    }
    return;
  }
  if (btn.dataset.action.startsWith('capsule-')) {
    capsuleAction(btn, { render, showToast });
    return;
  }
  if (btn.dataset.action.startsWith('offer-')) {
    offerAction(btn.dataset.action, btn.dataset.offer);
    return;
  }
  if (btn.dataset.action === 'team-claim') {
    if (isImitating()) return;
    const got = claimTeam();
    if (got) showToast(`<strong>🤝 Team-Bonus!</strong> +${got} 🪙 – ihr seid ein super Team!`, { mood: 'starry' });
    render();
    return;
  }
  if (friendsAction(btn, { render })) return;
  // 📱 TikTok-Main-Quest (Jesse, Laurin, Hanna) · 🚭 Detox · 🏋️‍♀️ Gym
  if (/^(ttm?|dx|gym)-/.test(btn.dataset.action)) {
    if (isImitating()) return;
    const s = loadState();
    const a = btn.dataset.action;
    const res = a.startsWith('dx-') ? detoxAction(btn, s) : a.startsWith('gym-') ? gymAction(btn, s) : tiktokAction(btn, s);
    if (!res) return;
    const last = res.awards.pop();
    res.awards.forEach((e) => addEntry(s, e));
    if (last) award(s, last);
    else {
      saveState(s);
      render();
    }
    if (res.confetti) confetti({ count: 220 });
    if (res.dialog) setTimeout(() => openDialog(res.dialog), 450);
    if (res.toast) setTimeout(() => showToast(res.toast.html, { mood: res.toast.mood }), last ? 2600 : 0);
    if (btn.dataset.action === 'tt-edit') app.querySelector('[data-tt-input]')?.focus();
    return;
  }
  // 📦 Zeitkapsel 2030 · 🔴 Rot-Jagd
  if (btn.dataset.action === 'cap30-open' || btn.dataset.action === 'rot-open') {
    if (isImitating()) return showToast('Beim Imitieren nicht 🛠️', { mood: 'wink' });
    (btn.dataset.action === 'cap30-open' ? openCapsule : openRot)({ render, award });
    return;
  }
  // 📨 Missionen für Freunde
  if (btn.dataset.action.startsWith('mission-')) {
    if (isImitating()) return;
    missionAction(btn).then((res) => {
      if (!res) return;
      if (res.dialog) return openDialog(res.dialog);
      if (res.award) award(res.state, res.award);
      else render();
      if (res.confetti) confetti({ count: 160 });
      if (res.toast) showToast(res.toast, { mood: 'love' });
    });
    return;
  }
  if (btn.dataset.action.startsWith('trade-')) {
    if (isImitating()) return;
    tradeAction(btn, { render, showToast });
    return;
  }
  if (btn.dataset.action.startsWith('streak-')) {
    if (isImitating()) return;
    const s = loadState();
    const msg = streakAction(btn.dataset.action, s);
    if (msg) {
      saveState(s);
      showToast(msg, { mood: btn.dataset.action === 'streak-rescue' ? 'love' : 'wink' });
    }
    render();
    return;
  }
  if (btn.dataset.action === 'reactions-seen') {
    tradeAction(btn, { render, showToast });
    return;
  }
  if (btn.dataset.action === 'share-score' || btn.dataset.action === 'share-photos') {
    shareToggle(btn.dataset.action, btn.checked);
    return;
  }
  if (btn.dataset.action.startsWith('cd-')) {
    const s = loadState();
    if (countdownAction(btn.dataset.action, btn, s) === 'save') saveState(s);
    render();
    if (btn.dataset.action === 'cd-new') app.querySelector('.cd-form input')?.focus();
    return;
  }
  if (btn.dataset.action === 'recap-open') {
    const range = yearRange(Number(btn.dataset.year));
    openRecap(loadState(), range, {
      onSeen: () => {
        if (isImitating()) return;
        const s = loadState();
        s.recapSeen = [...new Set([...(s.recapSeen || []), range.key])].slice(-40);
        if (YEAR_BADGES[range.year]) grantKoraBadge(s, YEAR_BADGES[range.year]);
        saveState(s);
        render();
      },
    });
    return;
  }
  if (btn.dataset.action === 'game-open') {
    openGame(loadState(), { onReward: gameReward });
    return;
  }
  if (btn.dataset.action.startsWith('push-')) {
    pushToggle(btn);
    return;
  }
  const state = loadState();
  const task = taskById(btn.dataset.task);

  switch (btn.dataset.action) {
    case 'complete': {
      const index = Number(btn.dataset.variant);
      const s = variantState(task, index, entriesToday(state));
      if (s.disabled) return;
      const v = task.variants[index];
      const label = task.variants.length > 1 ? `${task.name} · ${v.label}` : task.name;
      if (v.count) {
        const rec = v.count.record !== false && state.records?.[task.id];
        askForm({
          text: v.count.label,
          field: { type: 'number', unit: v.count.unit, max: v.count.max, step: v.count.step, placeholder: rec ? `Rekord: ${fmtNum(rec)}` : '' },
          onSubmit: (n) => {
            const s2 = loadState();
            const st = variantState(task, index, entriesToday(s2));
            if (st.disabled) return true;
            awardCount(s2, v.count, task.id, st.points, { task: task.id, cat: task.cat, variant: index, label })(n);
          },
        });
        return;
      }
      award(state, { task: task.id, cat: task.cat, variant: index, label, points: s.points });
      break;
    }
    case 'undo-last': {
      const last = entriesToday(state)
        .filter((en) => en.task === task.id)
        .sort((a, b) => b.t - a.t)[0];
      if (last) removeEntry(state, last.id);
      hideToast();
      render();
      break;
    }
    case 'undo': {
      removeEntry(state, btn.dataset.entry);
      hideToast();
      render();
      break;
    }
    case 'timer-start': {
      if (state.timer || taskFull(task, entriesToday(state))) return;
      state.timer = { taskId: task.id, minutes: Number(btn.dataset.min), start: Date.now() };
      saveState(state);
      render();
      break;
    }
    case 'timer-cancel': {
      if (!confirm('Timer abbrechen? Dann gibt es keine Punkte.')) return;
      state.timer = null;
      saveState(state);
      render();
      break;
    }
    case 'timer-claim': {
      const t = state.timer;
      if (!t || timerRemaining(t) > 0) return;
      const tt = taskById(t.taskId);
      state.timer = null;
      if (!tt) {
        saveState(state);
        render();
        return;
      }
      award(state, {
        task: tt.id,
        cat: tt.cat,
        variant: 'timer',
        label: `${tt.name} · ${t.minutes} min`,
        points: timerPoints(tt, t.minutes),
      });
      break;
    }
    case 'journal-save': {
      const input = app.querySelector('[data-journal-draft]');
      const text = input ? input.value.trim() : '';
      if (ownWords(text).length < 10) {
        showToast('Schreib noch ein paar Worte mehr 🙂', { mood: 'question' });
        input?.focus();
        return;
      }
      state.journal.push({ id: newId(), t: Date.now(), day: dayKey(), text });
      saveDraft('');
      if (!taskFull(task, entriesToday(state))) {
        award(state, { task: task.id, cat: task.cat, variant: 0, label: task.name, points: task.variants[0].points });
      } else {
        saveState(state);
        render();
        showToast('<strong>Gespeichert!</strong> Danke, dass du schreibst 📓', { mood: 'love' });
      }
      break;
    }
    case 'journal-prompt': {
      const input = app.querySelector('[data-journal-draft]');
      if (!input) return;
      const q = btn.dataset.q || '';
      const cur = input.value.trimEnd();
      input.value = `${cur ? `${cur}\n\n` : ''}${q} `;
      saveDraft(input.value);
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
      btn.disabled = true;
      break;
    }
    case 'journal-delete': {
      if (!confirm('Diesen Journal-Eintrag löschen? Das kann nicht rückgängig gemacht werden.')) return;
      state.journal = state.journal.filter((j) => j.id !== btn.dataset.id);
      saveState(state);
      render();
      break;
    }
    case 'custom-delete': {
      if (!confirm(`Quest „${task.name}“ entfernen? Bereits gesammelte Punkte bleiben.`)) return;
      state.customTasks = state.customTasks.filter((t) => t.id !== task.id);
      if (state.timer?.taskId === task.id) state.timer = null;
      saveState(state);
      render();
      break;
    }
    case 'cal-prev':
    case 'cal-next':
      shiftMonth(btn.dataset.action === 'cal-prev' ? -1 : 1);
      render();
      break;
    case 'cal-day':
      cal.day = btn.dataset.day;
      render();
      app.querySelector('.cal')?.nextElementSibling?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      break;
    case 'photo-delete':
      removePhoto();
      break;
    case 'cat-edit':
      toggleQuestEdit(btn.dataset.cat);
      render();
      break;
    case 'task-hide': {
      if (!task) return;
      state.taskPrefs[task.id] = 'off';
      saveState(state);
      render();
      showToast(`<strong>${esc(task.name)}</strong> ausgeblendet – unter „Mehr Quests“ holst du sie zurück`, { mood: 'wink' });
      break;
    }
    case 'task-show': {
      if (!task) return;
      state.taskPrefs[task.id] = 'on';
      saveState(state);
      render();
      showToast(`<strong>Neue Quest!</strong> ${esc(task.icon)} ${esc(task.name)} ist jetzt dabei`, { mood: 'cheer' });
      break;
    }
    case 'quest-done': {
      const q = oneTimeQuests(state).find((x) => x.id === btn.dataset.quest);
      if (!q || state.questDone[q.id]) return;
      const finish = (s, note) => {
        if (s.questDone[q.id]) return;
        s.questDone[q.id] = dayKey();
        if (note) {
          s.questNotes = { ...(s.questNotes || {}), [q.id]: note };
          noteToJournal(s, `${q.icon} ${q.title}`, note);
        }
        award(s, { task: `quest:${q.id}`, cat: q.cat, variant: 0, label: q.title, points: q.points });
      };
      // 🎯 Ziel-Quest: Schritt 1 = Ziel festlegen, Schritt 2 = „geschafft“ bestätigen
      if (q.goal) {
        const g = state.questGoals?.[q.id];
        if (!g) return askGoal(q);
        const days = daysSince(g.day);
        const early = days + 1 < (q.goal.days || 0);
        askConfirm({
          mood: early ? 'surprised' : 'starry',
          text: early
            ? `Dein Ziel: „${g.text}“ – es ist erst Tag ${days + 1} von ${q.goal.days}. Hast du es wirklich schon geschafft?`
            : `Dein Ziel: „${g.text}“. Hast du es geschafft? 🏅`,
          yes: early ? 'Ja, schon geschafft! 💪' : 'Ja, geschafft! 🏅',
          onYes: () => finish(loadState(), `Ziel: ${g.text} ✓ geschafft an Tag ${days + 1}`),
        });
        return;
      }
      if (q.input) {
        askForm({ mood: 'starry', text: q.input.label, field: { rows: q.input.rows, placeholder: q.input.placeholder }, button: `✓ Fertig · +${q.points}`, onSubmit: (t) => finish(loadState(), t) });
        return;
      }
      finish(state);
      break;
    }
    case 'quest-goal-edit': {
      const q = oneTimeQuests(state).find((x) => x.id === btn.dataset.quest);
      if (q?.goal) askGoal(q, state.questGoals?.[q.id]?.text);
      break;
    }
    case 'main-step': {
      const m = mainQuests(state).find((x) => x.id === btn.dataset.main);
      if (!m) return;
      // free: jede Etappe einzeln (data-step), sonst immer die nächste
      const i = m.free ? Number(btn.dataset.step) : state.mainDone[m.id] || 0;
      const step = m.steps[i];
      if (!step || mainStepDone(state, m, i)) return;
      const last = mainDoneCount(state, m) === m.steps.length - 1;
      if (!confirm(last ? `Wirklich geschafft: „${step.label}“? 🏆` : `Etappe geschafft: „${step.label}“?`)) return;
      const key = m.free ? `${m.id}.${i}` : m.id;
      state.mainDone[key] = m.free ? 1 : i + 1;
      // Zurücknehmen (store.js removeEntry): main:<key>:<Etappe> → mainDone[key] = min(…, Etappe)
      award(state, { task: m.free ? `main:${key}:0` : `main:${m.id}:${i}`, cat: m.cat, variant: 0, label: `${m.title} · ${step.label}`, points: step.points });
      break;
    }
    case 'settings-goal':
      state.dailyGoal = Number(btn.dataset.goal);
      saveState(state);
      render();
      break;
    case 'settings-social':
      state.socialMedia = btn.dataset.on === 'true';
      saveState(state);
      render();
      break;
    case 'avatar-reset':
      state.avatarData = null;
      state.avatarOff = false;
      saveState(state);
      render();
      break;
    case 'avatar-off':
      state.avatarData = null;
      state.avatarOff = true;
      saveState(state);
      render();
      break;
    case 'edit-interests':
      DIALOG_ACTIONS['edit-interests']();
      break;
    case 'backup-export': {
      exportBackup();
      break;
    }
    case 'acc-code': {
      const c = getClaim();
      if (c?.ok && c.code) openCodeSheet({ name: state.name, code: c.code, again: true });
      break;
    }
    case 'acc-renew': {
      if (!confirm('Neuen Code erstellen? Der alte funktioniert dann nicht mehr – auf deinen anderen Geräten gibst du den neuen einmal ein.')) break;
      renewCode(state).then((code) => {
        if (code) openCodeSheet({ name: state.name, code, onClose: render });
        else showToast('Hat nicht geklappt – bist du online?', { mood: 'sad' });
      });
      break;
    }
    case 'acc-taken':
      openTakenSheet({ name: state.name, stale: Boolean(getClaim()?.stale), onRestored: accRestored });
      break;
    case 'acc-unlink': {
      const label = btn.dataset.label || 'Gerät';
      if (!confirm(`„${label}“ entfernen? Es gleicht sich dann nicht mehr ab. Zum Wiederverbinden brauchst du deinen Code.`)) break;
      unlinkDevice(state.name, btn.dataset.uid)
        .then((r) => {
          showToast(r === 'ok' ? `<strong>${esc(label)} entfernt.</strong>` : 'Hat nicht geklappt 😕', { mood: r === 'ok' ? 'wink' : 'sad' });
          render();
        })
        .catch(() => showToast('Keine Verbindung 😕', { mood: 'sad' }));
      break;
    }
    case 'acc-release': {
      const n = btn.dataset.name;
      if (!confirm(`Profil „${n}“ freigeben? Das Handy, auf dem es gerade ist, verliert es. Wer es danach auswählt, bekommt den alten Stand (mit Gruppen-Passwort).`)) break;
      releaseProfile(n)
        .then((r) => {
          showToast(r === 'ok' ? `<strong>🔓 ${esc(n)} ist frei.</strong> Jetzt auf dem neuen Handy auswählen.` : 'Das darf nur Jesses Handy.', { mood: r === 'ok' ? 'wink' : 'sad' });
          resetAdminProfiles();
          cloudCache.members = null;
          render();
        })
        .catch(() => showToast('Keine Verbindung 😕', { mood: 'sad' }));
      break;
    }
    case 'kora-hello': {
      state.koraMet = true;
      saveState(state);
      render();
      break;
    }
  }
});

// ---------- Eigene Quest hinzufügen ----------

app.addEventListener('submit', async (e) => {
  if (e.target.matches('[data-gate-form]')) {
    e.preventDefault();
    const ok = await gateCheck();
    render();
    window.scrollTo(0, 0);
    if (ok) showToast('<strong>Willkommen im Club!</strong> Du gehörst eindeutig dazu 🎉', { mood: 'jump' });
    return;
  }
  if (e.target.matches('[data-admin-form]')) {
    e.preventDefault();
    if (!adminAllowed(loadState())) return;
    adminSubmit(e.target, { render, showToast });
    return;
  }
  if (e.target.matches('[data-cd-form]')) {
    e.preventDefault();
    const s = loadState();
    const msg = countdownSubmit(e.target, s);
    if (msg) {
      saveState(s);
      render();
      showToast(msg, { mood: 'starry' });
    }
    return;
  }
  if (e.target.matches('[data-capsule-form]')) {
    e.preventDefault();
    capsuleSubmit(e.target, { render, showToast });
    return;
  }
  const form = e.target.closest('.add-form');
  if (!form) return;
  e.preventDefault();
  const data = new FormData(form);
  const name = String(data.get('name') || '').trim();
  if (!name) return;
  const state = loadState();
  state.customTasks.push({
    id: `c-${newId()}`,
    cat: form.dataset.cat,
    name,
    icon: String(data.get('icon') || '⭐'),
    custom: true,
    limit: Number(data.get('limit')) || 1,
    variants: [{ label: 'Erledigt', points: Number(data.get('points')) || 10 }],
  });
  saveState(state);
  render();
  showToast(`<strong>Neue Quest!</strong> ${esc(name)} ist jetzt dabei 🌿`, { mood: 'cheer' });
});

// Journal-Entwurf laufend sichern
app.addEventListener('input', (e) => {
  if (e.target.matches('[data-journal-draft]')) saveDraft(e.target.value);
  if (e.target.matches('[data-gate]')) gateInput(e.target);
  if (e.target.matches('[data-ob-secret]')) ob.secret = e.target.value;
  // Eigener Name: Knopf live anpassen, ohne das Tippen zu unterbrechen
  if (e.target.matches('[data-ob-name]')) {
    ob.name = e.target.value;
    const next = app.querySelector('.ob-next');
    const n = ob.name.trim();
    next.disabled = !n;
    next.textContent = n ? `Weiter als ${n}` : 'Weiter';
  }
});

// Enter im Namensfeld = Weiter
app.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.matches('[data-ob-name], [data-ob-secret]')) {
    e.preventDefault();
    app.querySelector('.ob-next')?.click();
  }
  if (e.key === 'Enter' && e.target.matches('[data-tt-input]')) {
    e.preventDefault();
    app.querySelector('[data-action="tt-save"]')?.click();
  }
});

app.addEventListener('change', (e) => {
  if (adminChange(e)) return;
  if (e.target.matches('[data-backup-import]')) importBackup(e.target);
  if (e.target.matches('[data-photo-input]')) addPhoto(e.target);
  if (e.target.matches('[data-avatar-input]')) setAvatar(e.target);
});

requestPersistentStorage();
if (!isImitating()) setTimeout(() => backupSweep().then((n) => n && render()), 6000); // ☁️ Fotos nachsichern
if (!weatherOff(loadState())) loadWeather(() => !document.activeElement?.matches('input, textarea') && !dialogEl.classList.contains('is-open') && render());

// ---------- Timer-Anzeige jede Sekunde aktualisieren ----------

setInterval(() => {
  if (!activeTimer) return;
  const rest = timerRemaining(activeTimer);
  if (rest === 0) {
    render(); // zeigt "Punkte abholen"
    activeTimer = null;
    return;
  }
  for (const el of document.querySelectorAll('[data-timer]')) el.textContent = formatMs(rest);
  for (const el of document.querySelectorAll('[data-ring]')) {
    el.style.strokeDashoffset = el.dataset.c * (1 - rest / el.dataset.ring);
  }
}, 1000);

window.addEventListener('hashchange', () => {
  render();
  window.scrollTo(0, 0);
});
// Beim Zurückkehren in die App (z. B. Handy entsperrt) neu zeichnen –
// aber nicht, während du gerade tippst
document.addEventListener('visibilitychange', () => {
  if (document.hidden) flushBackup();
  else if (!isImitating()) syncNow(); // zurück in der App → gucken, ob das andere Gerät was Neues hat
  if (!document.hidden && !isImitating()) setTimeout(() => backupSweep().then((n) => n && render()), 4000);
  if (!document.hidden && !weatherOff(loadState())) loadWeather(() => !document.activeElement?.matches('input, textarea') && render());
  const typing = document.activeElement?.matches('input, textarea');
  if (!document.hidden && !typing) render();
});
render();

// Minispiel vorbei: Rekord merken, erste Runde des Tages gibt Punkte
function gameReward({ game, score, firstToday, record }) {
  const s = loadState();
  if (record) s.gameBests = { ...(s.gameBests || {}), [game.id]: score };
  if (firstToday && !isImitating()) {
    addEntry(s, { task: `game:${game.id}`, cat: 'leben', label: game.label || `${game.name} mit Kora`, points: GAME_POINTS });
  } else saveState(s);
  render();
  return loadState();
}

// Benachrichtigungen an/aus + Einstellungen
async function pushToggle(btn) {
  if (isImitating()) return render();
  const s = loadState();
  s.push = { ...(s.push || {}) };
  const a = btn.dataset.action;
  if (a === 'push-on') {
    if (btn.checked) {
      try {
        await enablePush({ ...s, push: { ...s.push, on: true } });
        s.push.on = true;
        showToast('<strong>🔔 An!</strong> Ich melde mich bei dir.', { mood: 'love' });
      } catch (err) {
        s.push.on = false;
        const msg = err.message === 'nopass' ? 'Erst im Kapselautomaten das Passwort eingeben.' : err.message === 'denied' ? 'Du hast es nicht erlaubt – geht in den Handy-Einstellungen.' : `Hat nicht geklappt 😕<br /><small>${esc(String(err.message || err).slice(0, 160))}</small>`;
        showToast(msg, { mood: 'sad' });
      }
    } else {
      s.push.on = false;
      disablePush();
    }
  } else if (a === 'push-reactions') s.push.reactions = btn.checked;
  else if (a === 'push-daily') s.push.daily = btn.checked;
  else if (a === 'push-hour') s.push.hour = Number(btn.dataset.hour);
  saveState(s);
  render();
}

// trade.js lädt die Freundesliste nach und bittet dann ums Neuzeichnen
document.addEventListener('kora-render', () => render());
