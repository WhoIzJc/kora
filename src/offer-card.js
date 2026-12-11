// Die "Daily Offer"-Karte auf der Startseite
import { categories } from './categories.js';
import { offerById } from './offers.js';
import { esc } from './util.js';

const pad = (n) => String(n).padStart(3, '0');

function greeting(name) {
  const h = new Date().getHours();
  const g = h < 11 ? 'Guten Morgen' : h < 17 ? 'Hallo' : 'Guten Abend';
  return `${g}, ${esc(name)}.`;
}

function header(state, sub) {
  const day = new Date().toLocaleDateString('de-DE', { weekday: 'long' }).toUpperCase();
  return `
    <div class="offer-head">
      <div>
        <span class="offer-eyebrow">${day} · DAILY OFFER #${pad(state.offers.number)}</span>
        <h2 class="offer-title">${greeting(state.name)}</h2>
        <p class="offer-sub">${sub}</p>
      </div>
      <button class="offer-spark" data-dialog="offerInfo" aria-label="Wie Kora die Angebote auswählt">✦</button>
    </div>`;
}

function item(entry, index) {
  const o = offerById(entry.id);
  if (!o) return '';
  const c = categories.find((x) => x.id === o.cat);
  const btn =
    entry.status === 'open'
      ? `<button class="offer-btn" data-action="offer-accept" data-offer="${o.id}">Annehmen</button>`
      : entry.status === 'accepted'
        ? `<button class="offer-drop" data-action="offer-drop" data-offer="${o.id}" aria-label="Doch nicht">×</button>
           <button class="offer-btn is-go" data-action="offer-done" data-offer="${o.id}">Erledigt ✓</button>`
        : '<span class="offer-done-badge">✓ Geschafft</span>';
  return `
    <article class="offer is-${entry.status}" style="--color:${c.color}; --i:${index}">
      <div class="offer-row">
        <span class="offer-cat">${o.icon} ${c.short.toUpperCase()}</span>
        <span class="offer-min">${o.min ? `${o.min} Min.` : 'Ganzer Tag'}</span>
      </div>
      <h3 class="offer-name">${o.title}</h3>
      <p class="offer-text">${o.text}</p>
      ${entry.why ? `<p class="offer-why">🐾 ${entry.why}</p>` : ''}
      <div class="offer-row offer-foot">
        <span class="offer-pts">+${o.points} P</span>
        <span class="offer-actions">${btn}</span>
      </div>
    </article>`;
}

export function offerCard(state, { revealing = false } = {}) {
  const offers = state.offers;
  if (!offers) return '';

  // Noch verdeckt: Überraschung!
  if (!offers.revealed) {
    const backs = offers.items
      .map((it, i) => {
        const c = categories.find((x) => x.id === offerById(it.id)?.cat);
        return `<span class="offer-back" style="--color:${c?.color}; --i:${i}">?</span>`;
      })
      .join('');
    return `
      <section class="offer-card is-hidden">
        ${header(state, 'Kora hat heute drei Angebote für dich vorbereitet …')}
        <div class="offer-backs">${backs}</div>
        <button class="offer-reveal" data-action="offer-reveal">Aufdecken ✨</button>
      </section>`;
  }

  const done = offers.items.filter((i) => i.status === 'done').length;
  const touched = offers.items.some((i) => i.status !== 'open');
  const sub =
    done === 3
      ? 'Alle drei geschafft! Kora ist sprachlos 🎉'
      : done > 0
        ? `${done} von 3 geschafft – weiter so!`
        : 'Ich habe heute drei Angebote für dich.';

  const footer = offers.rerolled
    ? '<p class="offer-note">Morgen früh hat Kora neue Angebote für dich.</p>'
    : touched
      ? ''
      : `<button class="offer-reroll" data-action="offer-reroll">Heute lieber etwas anderes <span>↓</span></button>`;

  return `
    <section class="offer-card ${revealing ? 'is-revealing' : ''}">
      ${header(state, sub)}
      <div class="offer-list">${offers.items.map(item).join('')}</div>
      ${footer}
    </section>`;
}
