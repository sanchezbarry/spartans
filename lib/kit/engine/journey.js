/* Kit app.js goToScene() and showGoal(). They live in their own module so
   that scene.js and home.js can both import them without a circular import.
   Client only; nothing runs at import time. Changes from the kit are marked
   "port:". */
import atlas from './atlas.js';
import { isQuiet, stopShow } from './runtime.js';
import { goalMarkup, planDetailMarkup } from './home-copy.js';
import { $, $$ } from './dom.js';

/**
 * Scroll the home journey to stop `key` (0–10, or 'latest' for the advisor
 * line-up below the journey). Stops autoplay first. Smooth unless motion is
 * paused or `instant` is true.
 * @param {number | string} key
 * @param {boolean} [instant]
 */
export function goToScene(key, instant = false) {
  stopShow();
  let sticky = $('.sticky');
  if (!sticky) return;
  // port: guard the 'latest' target instead of throwing when it is missing
  const end = key === 'latest' ? $('.human') || $('.latest') : null;
  if (key === 'latest' && !end) return;
  let top = key === 'latest' ? end.offsetTop - 54 : Math.round(sticky.offsetHeight * atlas.timeline[Number(key)]);
  window.scrollTo({ top, behavior: isQuiet() || instant ? 'instant' : 'smooth' }); // port: kit read the `quiet` global
}

/**
 * Show life-stage goal `i` (0–3) in `#goal`, press the matching `#goals`
 * tab, and make `#goal` open `dialog#planDetail` with that goal's notes.
 * No-op when `#goal` already shows goal `i` (its `data-active`).
 * @param {number} i
 */
export function showGoal(i) {
  const el = $('#goal');
  if (!el || el.dataset.active === String(i)) return;
  el.dataset.active = i;
  $$('#goals button').forEach((b, j) => b.setAttribute('aria-pressed', i === j));
  el.innerHTML = goalMarkup(i);
  el.onclick = () => {
    goToScene(i + 6, true);
    const detail = $('#planDetail');
    if (!detail) return; // port: guard
    detail.innerHTML = planDetailMarkup(i); // port: "Talk it through" links to /coffee/<goal>
    detail.showModal();
  };
}
