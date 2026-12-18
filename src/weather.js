// 🌦️ Wetter-Kora: Kora kennt das Wetter in Magdeburg (Open-Meteo, ohne Schlüssel, ohne Standort-Freigabe –
// die Stadt ist fest eingestellt, es wird nichts über dich verschickt).
// Einmal am Tag sagt sie was dazu und schlägt eine kleine Wetter-Quest vor (+10 P, einmal am Tag).
import { dayKey } from './store.js';
import { abroadOf } from './group.js';

// Wer gerade im Ausland ist (Henna, Elli), bekommt gar kein Wetter – Magdeburg wäre da sinnlos
export const weatherOff = (state) => !!abroadOf(state);

const URL =
  'https://api.open-meteo.com/v1/forecast?latitude=52.13&longitude=11.62' +
  '&current=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max' +
  '&timezone=Europe%2FBerlin&forecast_days=1';
const KEY = 'kora-wx';
const MAX_AGE = 45 * 60e3;
export const WX_POINTS = 10;
export const WX_TASK = 'wetter';

let wx = null;
try {
  wx = JSON.parse(localStorage.getItem(KEY) || 'null');
} catch {
  wx = null;
}
let loading = false;

// Lädt (höchstens alle 45 Min.) – onFresh wird nur aufgerufen, wenn sich was geändert hat
export async function loadWeather(onFresh) {
  if (loading || (wx && Date.now() - wx.at < MAX_AGE)) return;
  loading = true;
  try {
    const r = await fetch(URL);
    if (!r.ok) return;
    const j = await r.json();
    const next = {
      at: Date.now(),
      day: dayKey(),
      temp: Math.round(j.current?.temperature_2m),
      code: Number(j.current?.weather_code),
      isDay: j.current?.is_day === 1,
      max: Math.round(j.daily?.temperature_2m_max?.[0]),
      min: Math.round(j.daily?.temperature_2m_min?.[0]),
      rain: Number(j.daily?.precipitation_probability_max?.[0]) || 0,
    };
    if (!Number.isFinite(next.temp) || !Number.isFinite(next.code)) return;
    const changed = !wx || wx.code !== next.code || wx.temp !== next.temp || wx.day !== next.day;
    wx = next;
    localStorage.setItem(KEY, JSON.stringify(wx));
    if (changed) onFresh?.();
  } catch {
    /* offline – dann eben kein Wetter */
  } finally {
    loading = false;
  }
}

// Wetter-Art aus WMO-Code + Temperatur
function kindOf(w) {
  const c = w.code;
  if (c >= 95) return 'storm';
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 'snow';
  if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return 'rain';
  if (c === 45 || c === 48) return 'fog';
  if (w.temp >= 28) return 'hot';
  if (w.temp <= -2) return 'frost';
  if (c <= 1) return w.isDay ? 'sun' : 'clear';
  return 'cloud';
}

const WX = {
  storm: { icon: '⛈️', word: 'Gewitter', mood: 'surprised', line: 'Gewitter über Magdeburg! Bleib lieber drin – ich versteck mich auch 🙈',
    quest: 'Gewitter-Show: 10 Minuten am Fenster sitzen, Handy weg, nur gucken und zählen, wie weit der Blitz weg ist (Sekunden ÷ 3 = km).' },
  snow: { icon: '❄️', word: 'Schnee', mood: 'starry', line: 'ES SCHNEIT in Magdeburg! ❄️ Ich dreh durch, Quokkas kennen das nicht!',
    quest: 'Raus in den Schnee: Bau einen Mini-Schneemann, mach einen Schneeengel oder schreib deinen Namen in den Schnee. Foto optional, Spaß Pflicht.' },
  rain: { icon: '🌧️', word: 'Regen', mood: 'calm', line: 'Regen in Magdeburg 🌧️ Perfekter Tag für drinnen und gemütlich.',
    quest: 'Regen-Ritual: Tee oder Kakao machen, Regen-Playlist an und 15 Minuten was nur für dich – lesen, zeichnen, aufräumen, egal.' },
  fog: { icon: '🌫️', word: 'Nebel', mood: 'surprised', line: 'Nebel in Magdeburg 🌫️ Sieht aus wie im Horrorfilm. Ich bleib dicht bei dir.',
    quest: 'Nebel-Foto: Geh kurz raus und mach das gruseligste oder schönste Nebel-Foto, das du hinkriegst.' },
  hot: { icon: '🥵', word: 'Hitze', mood: 'sleepy', line: 'Hitze in Magdeburg 🥵 Ich schmelze. Du bitte nicht.',
    quest: 'Hitze-Check: Zwei extra große Gläser Wasser trinken und 10 Minuten in den Schatten oder kalt abduschen.' },
  frost: { icon: '🥶', word: 'Frost', mood: 'surprised', line: 'Frost in Magdeburg 🥶 Mütze auf, Handschuhe an, Kora unter die Jacke.',
    quest: 'Frost-Runde: 10 Minuten an die kalte, klare Luft. Danach was Warmes trinken – das ist der beste Teil.' },
  sun: { icon: '☀️', word: 'Sonne', mood: 'cheer', line: 'Sonne in Magdeburg! ☀️ Das ist eine Einladung, raus mit dir!',
    quest: 'Sonnen-Tanken: Mindestens 20 Minuten raus ins Licht. Spazieren, Bank, Balkon – Hauptsache Sonne im Gesicht.' },
  clear: { icon: '🌙', word: 'klarer Himmel', mood: 'calm', line: 'Klarer Himmel über Magdeburg 🌙 Heute sieht man vielleicht sogar Sterne.',
    quest: 'Sternegucken: Geh heute Abend kurz raus und such dir drei Sterne. Bonus, wenn du einen Namen dafür erfindest ✨' },
  cloud: { icon: '☁️', word: 'grau', mood: 'neutral', line: 'Magdeburg ist heute grau in grau ☁️ Dann bringen wir eben selber Farbe rein.',
    quest: 'Farbe gegen Grau: Dreh deinen Lieblingssong laut und tanz einmal komplett durch. Ja, ganz. Ich schau weg.' },
};

export function weatherNow() {
  if (!wx || wx.day !== dayKey() || Date.now() - wx.at > 6 * 3600e3) return null;
  const k = kindOf(wx);
  return { ...wx, kind: k, ...WX[k] };
}

const wxDone = (state) => state.wxDone === dayKey();

// Für Koras Startseite: einmal am Tag, bis man es gesehen hat
export function weatherLine(state) {
  if (weatherOff(state)) return null;
  const w = weatherNow();
  if (!w || state.wxSeen === dayKey()) return null;
  return {
    mood: w.mood,
    text: `${w.icon} ${w.temp}° · ${w.line}`,
    button: wxDone(state) ? '🌦️ Wetter' : '🌦️ Wetter-Quest',
    dialog: 'weather',
  };
}

export const WEATHER_DIALOGS = {
  weather: {
    mood: () => weatherNow()?.mood || 'neutral',
    text: (state) => {
      const w = weatherNow();
      if (!w) return 'Hmm, ich krieg das Wetter gerade nicht rein 📡 Schau einfach aus dem Fenster 😅';
      const range = Number.isFinite(w.min) ? `Heute ${w.min}° bis ${w.max}°${w.rain >= 30 ? `, ${w.rain} % Regenrisiko` : ''}.` : '';
      return `${w.icon} <strong>Magdeburg: ${w.temp}°, ${w.word}.</strong> ${range}<br><br>${wxDone(state) ? 'Wetter-Quest für heute hast du schon ✅' : `Wetter-Quest: ${w.quest}`}`;
    },
    options: (state) => [
      ...(weatherNow() && !wxDone(state) ? [{ label: `✅ Gemacht! (+${WX_POINTS} P)`, set: (s) => { s.wxSeen = dayKey(); }, action: 'wxQuest' }] : []),
      { label: wxDone(state) ? 'Danke, Kora 🌦️' : 'Vielleicht später', set: (s) => { s.wxSeen = dayKey(); }, close: true },
    ],
  },
};

export { wxDone };
