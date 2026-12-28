/* Shared motion and playback state for the kit engines (client only).
   Replaces the kit's page globals `quiet`, `cancelPlayback`, `stopShow()` and
   `syncMotion()` from app.js. Nothing here touches window/document at import
   time, so it is safe to import from client components that also render on the
   server. */

let quiet = false;
let initialised = false;
let cancelPlayback = null;
const listeners = new Set();

/** Read the OS reduced-motion preference once on the client and follow changes. */
export function initMotion() {
  if (initialised || typeof window === 'undefined') return;
  initialised = true;
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  quiet = media.matches;
  media.addEventListener?.('change', (e) => setQuiet(e.matches));
  apply();
}

export const isQuiet = () => quiet;

/** Kit syncMotion() + the `.motion` button handler: stop autoplay, flip the
    flag, toggle body.paused and wake paused loops with a resize event. */
export function setQuiet(value) {
  const next = !!value;
  stopShow();
  if (next === quiet) {
    apply();
    return;
  }
  quiet = next;
  apply();
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('resize'));
}

function apply() {
  if (typeof document !== 'undefined') document.body.classList.toggle('paused', quiet);
  for (const fn of listeners) fn(quiet);
}

/** Subscribe to motion changes. Calls `fn` immediately; returns an unsubscribe function. */
export function subscribe(fn) {
  listeners.add(fn);
  fn(quiet);
  return () => listeners.delete(fn);
}

/** Kit stopShow(): cancel "Play journey" autoplay if it is running. */
export function stopShow() {
  if (cancelPlayback) cancelPlayback();
}

export function setCancelPlayback(fn) {
  cancelPlayback = fn || null;
}

export function getCancelPlayback() {
  return cancelPlayback;
}
