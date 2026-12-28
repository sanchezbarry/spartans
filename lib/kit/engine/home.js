/* Home page mount: what the kit's render() in app.js does for #home, plus the
   same-page journey links (#portal, #framework, #goals, #home). Client only;
   nothing runs at import time. */
import { initMotion } from './runtime.js';
import { mountScenes, pageMotion } from './scene.js';
import { goToScene, showGoal } from './journey.js';
import { answerMarkup } from './home-copy.js';
import { $, bindTabs } from './dom.js';

export { goToScene, showGoal };

/** Journey stop for each same-page hash (kit app.js:219-222 and 242). The kit's
    `#home` link is `/` in the port, so no hash also means stop 0. */
const journeyStops = { '': 0, '#home': 0, '#portal': 10, '#framework': 1, '#goals': 6 };

/**
 * The last fragment of a URL hash: '#portal' for '#portal', '' for ''.
 * port: Next 16.2's router builds the URL of a client navigation to a route it
 * has cached as the cached canonical URL plus the new hash, and the cached one
 * keeps the hash of the navigation that first filled the cache. A second
 * drawer "Meet SPARTIA" visit from another page therefore lands on
 * "/#portal#portal" (or "/#framework#portal" after "How we plan"). The
 * requested fragment is always the last one.
 * @param {string} hash
 */
const lastFragment = (hash) => hash.slice(Math.max(0, hash.lastIndexOf('#')));

/** Journey stop for a URL hash, or undefined when the hash is not a journey stop. @param {string} hash */
const stopFor = (hash) => journeyStops[lastFragment(hash)];

const modified = (e) => e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;

/** @param {EventTarget | null} target */
const anchorOf = (target) => {
  const a = target instanceof Element ? target.closest('a[href]') : null;
  if (!a || (a.getAttribute('target') && a.getAttribute('target') !== '_self') || a.hasAttribute('download')) return null;
  return /** @type {HTMLAnchorElement} */ (a);
};

/**
 * Mount the home page engines on the server-rendered kit markup.
 *
 * - Scrolls instantly to the stop named by `location.hash` (#portal → 10,
 *   #framework → 1, #goals → 6, anything else → 0). A hash the Next router
 *   repeated ("#portal#portal") counts as its last fragment and is rewritten
 *   in place with history.replaceState.
 * - `#cover` tabs write the Tan family facts into `#answer`.
 * - `#goals` tabs jump to stops 6–9; `#goal` shows the goal and opens
 *   `dialog#planDetail`.
 * - Starts mountScenes (the WebGL journey) and pageMotion (Play journey,
 *   skyTouch, phases, advisor rail, planDetail closing).
 * - Same-page links whose URL is this page's path (`/`), bare or with
 *   #portal, #framework, #goals or #home (next/link or plain <a>), scroll the
 *   journey (smoothly, unless motion is paused) instead of navigating, close
 *   open `dialog.example` notes, and update the URL with
 *   history.replaceState. `hashchange` does the same (kit render()).
 *
 * @param {{ navigate?: (href: string) => void }} [options]
 *   `navigate`: optional client-side navigation (e.g. `href => router.push(href)`)
 *   for same-origin links inside `#planDetail` ("Talk it through" →
 *   `/coffee/<goal>`). Without it those links do a normal page load.
 * @returns {() => void} cleanup
 */
export function mountHome(options = {}) {
  initMotion();
  const offs = [];

  // app.js:233 The Tan family example.
  offs.push(bindTabs('#cover', (n) => {
    const answer = $('#answer');
    if (answer) answer.innerHTML = answerMarkup(n);
  }));

  // app.js:234-237 Life-stage goals.
  const goalTabs = $('#goals'), goal = $('#goal');
  if (goalTabs) {
    // port: the server may have rendered goal 0 already; let showGoal(0) bind #goal either way.
    if (goal) delete goal.dataset.active;
    showGoal(0);
    goalTabs.onclick = (e) => {
      const b = e.target.closest('button');
      if (b) goToScene(6 + Number(b.dataset.key));
    };
    offs.push(() => {
      goalTabs.onclick = null;
      if (goal) goal.onclick = null;
    });
  }

  // app.js:242 Initial stop from the URL hash, instantly.
  if ($('#journey')) {
    // port: first undo a hash the Next router repeated (see lastFragment).
    // Next's history.replaceState patch keeps its own state for the entry.
    const hash = lastFragment(location.hash);
    if (hash !== location.hash) history.replaceState(null, '', location.pathname + location.search + hash);
    goToScene(stopFor(hash) ?? 0, true);
  }

  // app.js:245 The journey and the page's extras.
  offs.push(mountScenes(), pageMotion());

  // app.js:219-222 Same-page journey links. The home page's own path is "/".
  const homePath = location.pathname;
  const closeNotes = () => {
    for (const box of document.querySelectorAll('dialog.example[open]')) box.close();
  };
  const onHash = () => {
    const key = stopFor(location.hash);
    if (key === undefined || !$('#journey')) return;
    closeNotes();
    goToScene(key);
  };
  const onClick = (e) => {
    if (modified(e)) return;
    const a = anchorOf(e.target);
    if (!a) return;
    const url = new URL(a.href, location.href);
    const key = stopFor(url.hash);
    if (url.origin !== location.origin || url.pathname !== homePath || key === undefined || !$('#journey')) return;
    e.preventDefault(); // next/link skips its own navigation when the click is default-prevented
    closeNotes();
    goToScene(key);
    const next = url.pathname + url.search + url.hash;
    if (next !== location.pathname + location.search + location.hash) history.replaceState(null, '', next);
  };
  window.addEventListener('hashchange', onHash);
  window.addEventListener('click', onClick, true);
  offs.push(() => {
    window.removeEventListener('hashchange', onHash);
    window.removeEventListener('click', onClick, true);
  });

  // Optional client-side navigation for the planDetail link.
  const detail = $('#planDetail'), navigate = options.navigate;
  if (detail && navigate) {
    const onDetail = (e) => {
      if (modified(e)) return;
      const a = anchorOf(e.target);
      if (!a) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      e.preventDefault();
      navigate(url.pathname + url.search + url.hash);
    };
    detail.addEventListener('click', onDetail);
    offs.push(() => detail.removeEventListener('click', onDetail));
  }

  return () => {
    for (const off of offs.splice(0)) off();
  };
}
