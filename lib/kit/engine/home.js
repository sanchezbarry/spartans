/* Home page mount: what the kit's render() in app.js does for #home, plus the
   same-page journey links (#portal, #framework, #goals, #home). Client only;
   nothing runs at import time. */
import { initMotion } from './runtime.js';
import { mountScenes, pageMotion } from './scene.js';
import { goToScene, showGoal } from './journey.js';
import { answerMarkup } from './home-copy.js';
import { $, bindTabs, lastFragment, requestedHash } from './dom.js';

export { goToScene, showGoal };

/** Journey stop for each same-page hash (kit app.js:219-222 and 242). The kit's
    `#home` link is `/` in the port, so no hash also means stop 0. */
const journeyStops = { '': 0, '#home': 0, '#portal': 10, '#framework': 1, '#goals': 6 };

/** Journey stop for a URL hash, or undefined when the hash is not a journey
    stop. A hash the Next router repeated counts as its last fragment
    (dom.js lastFragment). @param {string} hash */
const stopFor = (hash) => journeyStops[lastFragment(hash)];

/**
 * port: hold a journey stop placed while the document is still loading.
 * On a hard load or reload the browser scrolls to the element the URL's hash
 * names (for "/#goals", the id="goals" tab rail, inside stop 7) as the
 * document finishes loading, which can come after mountHome has placed the
 * stop. Until one frame after the load event, a scroll the visitor did not
 * make puts the stop back; any wheel, touch, key or pointer input ends the
 * hold, as it ends the browser's own fragment scrolling. Returns its cleanup.
 * @param {number} key
 * @returns {() => void}
 */
function holdStopWhileLoading(key) {
  if (document.readyState === 'complete') return () => {};
  const inputs = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
  let frame = 0;
  const onScroll = () => goToScene(key, true); // no scroll, and no event, when already there
  const onLoad = () => {
    frame = requestAnimationFrame(() => {
      off();
      goToScene(key, true);
    });
  };
  const off = () => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('load', onLoad);
    for (const type of inputs) window.removeEventListener(type, off, true);
    cancelAnimationFrame(frame);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('load', onLoad);
  for (const type of inputs) window.addEventListener(type, off, { capture: true, passive: true });
  return off;
}

/** Home engines mounted now (React Strict Mode mounts twice in development). */
let mounted = 0;

/**
 * port: the kit sets `history.scrollRestoration = 'manual'` for the whole
 * site (app.js:262), so Back and Forward always land where render() puts
 * them. The port keeps the browser's 'auto' restoration, which suits the
 * other pages and "/" without a hash, except on a history entry whose URL
 * names a journey stop (#home, #framework, #goals, #portal). There it is
 * 'manual': on Back or Forward to such an entry the browser's restoration
 * ran after mountHome placed the stop, putting back the scroll the visitor
 * left at, or for "/#goals" scrolling to the id="goals" tab rail, inside
 * stop 7. The mode belongs to the current history entry, so call this
 * whenever the home URL's hash changes.
 */
const syncRestoration = () => {
  const mode = lastFragment(location.hash) && stopFor(location.hash) !== undefined ? 'manual' : 'auto';
  if (history.scrollRestoration !== mode) history.scrollRestoration = mode;
};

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
 * - Scrolls instantly to the stop named by the URL hash: none or #home → 0,
 *   #framework → 1, #goals → 6, #portal → 10. Any other hash is left to the
 *   browser. On a client navigation the hash is the one the clicked link
 *   asked for (dom.js requestedHash), because the Next router can carry an
 *   older hash into the URL ("/#portal" for "/", "/#portal#portal"); the
 *   address bar is corrected in place with history.replaceState.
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
 * - On a hard load, the stop is held until the document has loaded, so the
 *   browser's scroll to an element the hash names (#goals) cannot move it
 *   (holdStopWhileLoading).
 * - While the URL's hash is a journey stop, history.scrollRestoration is
 *   'manual', so Back and Forward to that entry land on its stop, as in the
 *   kit. Every other entry keeps 'auto' (see syncRestoration).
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
  let counted = false;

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
    // port: the hash the visitor's link asked for, which the Next router may
    // have prefixed with an older one (dom.js requestedHash). Put it in the
    // address bar; Next's history.replaceState patch keeps its own state.
    const hash = requestedHash();
    if (hash !== location.hash) history.replaceState(null, '', location.pathname + location.search + hash);
    // port: a hash that is not a journey stop (an anchor the page builder
    // added) is left to the browser and Next, which scroll to its element.
    const key = journeyStops[hash];
    if (key !== undefined) {
      goToScene(key, true);
      if (hash && document.getElementById(decodeURIComponent(hash.slice(1)))) offs.push(holdStopWhileLoading(key));
    }
    mounted++;
    counted = true;
    syncRestoration();
  }

  // app.js:245 The journey and the page's extras.
  offs.push(mountScenes(), pageMotion());

  // app.js:219-222 Same-page journey links. The home page's own path is "/".
  const homePath = location.pathname;
  const closeNotes = () => {
    for (const box of document.querySelectorAll('dialog.example[open]')) box.close();
  };
  const onHash = () => {
    if (!$('#journey')) return;
    syncRestoration();
    const key = stopFor(location.hash);
    if (key === undefined) return;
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
    syncRestoration();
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
    if (!counted) return;
    counted = false;
    mounted--;
    // Leaving the home page: the next page's entry goes back to 'auto'. Later,
    // not now: when the visitor leaves by a link, the router may push the new
    // entry after this cleanup, and the journey-stop entry being left must
    // stay 'manual' for Back. A new entry copies the mode of the entry it was
    // pushed from, so after the push the current entry is the new page's.
    setTimeout(() => {
      if (!mounted) history.scrollRestoration = 'auto';
    });
  };
}
