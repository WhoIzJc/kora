// Türsteher-Fragen: das Allererste beim ersten Öffnen – nur für unsere Gruppe.
// Die richtigen Antworten stehen hier nicht im Klartext, sondern nur als Prüfsumme (SHA-256).
import { koraImg } from './kora.js';
import { esc } from './util.js';

const KEY = 'kora-gate';

const QUESTIONS = [
  {
    id: 'farbe',
    q: 'Welche Farbe hatte die Jugendfeier?',
    ok: ['c6697a64caa69e993bd5af0a316e8cdba8a59230293b9d9cf112095b966a6a07'],
  },
  {
    id: 'freundin',
    q: 'Wie heißt Laurins indische beste Freundin?',
    ok: ['c643ded74def508a5bfa51df8d85bc584b8778eef3b3d2c25494ab5e0a408402'],
  },
  {
    id: 'uli',
    q: 'Kann Uli gut Auto fahren?',
    ok: [
      '7f6b741e07bd26a00c3856a46918f8e9d0567928e5672868a1faff96de9bd549', // nein
      '1cad413c4fb043e412ea8020af37e3fabe6fd2e46c789227b08f267fdeff4ee9', // nö
      '28e7e870d2c037a81aff188be69258b448a28396abb1e36055688e6c41bdfef9', // ne
      '69f6e70f85d9db5e022de9d466c582e895ddb922242deac9f0a31cead9c0098f', // nee
      'b51c5c552ea51b98fff6ae3b230a7cd214a1fee102817dbccce577695d0f28aa', // no
      'c07524dbd3fcc6fcef33b50b2cb90c4dc5f5d29e245a8c1a433a0514b7bf9578', // niemals
      '6b307469540bcc8c3dd1f9fd4145f9c04d49c2c0ee814d4a3475b95e8a053280', // auf keinen fall
    ],
    // Spezielle Antwort auf "ja"
    special: { match: /^(ja+|jo+|yes|klar|natürlich|na klar|safe|sicher)$/, text: 'Sei ehrlich mit dir selbst, Uli. 🚗💥' },
  },
];

// Eingaben bleiben erhalten, wenn neu gezeichnet wird
const answers = {};
let errors = {};

export function gatePassed() {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

const norm = (s) =>
  String(s || '')
    .trim()
    .toLowerCase()
    .replace(/[.!?,;:"'„“]+/g, '')
    .replace(/\s+/g, ' ');

async function sha(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`kora:${text}`));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function gateView() {
  const fields = QUESTIONS.map(
    (q, i) => `
      <label class="gate-q ${errors[q.id] ? 'is-wrong' : ''}">
        <span class="gate-num">${i + 1}</span>
        <span class="gate-label">${q.q}</span>
        <input class="ob-input gate-input" data-gate="${q.id}" value="${esc(answers[q.id] || '')}" autocomplete="off" autocapitalize="off" spellcheck="false" />
        ${errors[q.id] ? `<span class="gate-err">${errors[q.id]}</span>` : ''}
      </label>`
  ).join('');
  return `
    <section class="ob gate">
      <div class="ob-kora">${koraImg('question', 140)}</div>
      <h1 class="ob-title">Moment mal! 🕵️</h1>
      <p class="ob-text">Bevor’s losgeht, muss ich kurz checken, ob du zu uns gehörst. Drei Fragen – nur einmal.</p>
      <form class="gate-form" data-gate-form>
        ${fields}
        <button class="ob-next" type="submit">Prüfen</button>
      </form>
    </section>`;
}

export function gateInput(el) {
  answers[el.dataset.gate] = el.value;
}

// true = alles richtig (und gespeichert)
export async function gateCheck() {
  errors = {};
  for (const q of QUESTIONS) {
    const a = norm(answers[q.id]);
    if (!a) {
      errors[q.id] = 'Hier fehlt noch was 🙂';
      continue;
    }
    if (q.ok.includes(await sha(a))) continue;
    errors[q.id] = q.special?.match.test(a) ? q.special.text : 'Hmm, das stimmt nicht 🤔';
  }
  if (Object.keys(errors).length) return false;
  try {
    localStorage.setItem(KEY, '1');
  } catch {
    // ohne Speicher halt beim nächsten Mal nochmal
  }
  return true;
}
