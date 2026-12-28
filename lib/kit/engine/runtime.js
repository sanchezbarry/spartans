/* Shared motion and playback state for the kit engines (client only).
   Replaces the kit's page globals `quiet`, `cancelPlayback`, `stopShow()` and
   `syncMotion()` from app.js. Nothing here touches window/document at import
   time, so it is safe to import from client components that also render on the
   server. */

let quiet = false;
let initialised = false;
let cancelPlayback = null;
const listeners = new Set();
let linkClick = null;
let traversal = false;

/** Read the OS reduced-motion preference once on the client and follow changes.
    Also starts watchLinks() (see takeLinkClick). */
export function initMotion() {
  if (initialised || typeof window === 'undefined') return;
  initialised = true;
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  quiet = media.matches;
  media.addEventListener?.('change', (e) => setQuiet(e.matches));
  apply();
  watchLinks();
}

/* port: Next 16.2's router can build the URL of a client navigation from a
   canonical URL it cached earlier for the same route, including that
   earlier navigation's hash. After the drawer's "/#portal" has been the first
   client navigation to "/", the header's "/" lands on "/#portal" and a second
   "/#portal" lands on "/#portal#portal". The URL alone therefore does not say
   which hash a link asked for, so the engines read the clicked link instead
   (dom.js requestedHash). The listener is installed once, by initMotion(),
   which RouteEffects runs on every page; it only records, never prevents. */
function watchLinks() {
  document.addEventListener('click', (e) => {
    // Capture on document: after the home engine's window-capture handler,
    // so a same-page journey link it handled (defaultPrevented) is not recorded.
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
    if (!(a instanceof HTMLAnchorElement) || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    // A link to this same page (the skip link's "#main", an in-page anchor)
    // mounts nothing, so it ends any earlier record instead of starting one.
    // Otherwise a later back/forward arrival would read its hash.
    linkClick = url.pathname === location.pathname && url.search === location.search ? null : { url, at: performance.now() };
    traversal = false;
  }, true);
  // Back and forward: the next mount comes from the history entry, not from
  // the last click (whose navigation the visitor may have just undone).
  // Capture: at the window target, capture listeners run before the router's
  // own popstate listener, which renders the entry synchronously.
  window.addEventListener('popstate', () => { linkClick = null; traversal = true; }, true);
}

/**
 * Whether the latest navigation came from the back or forward button (a
 * popstate since the last recorded link click). Forgotten once read, so ask
 * once per arrival (RouteEffects does, on each pathname change). Client only.
 * @returns {boolean}
 */
export function takeTraversal() {
  const was = traversal;
  traversal = false;
  return was;
}

/**
 * The URL of the last unmodified, same-origin link click, if it happened at
 * most `maxAge` ms ago (default 15 s, enough for a slow navigation to
 * finish). It is forgotten once read, so only the next page mount sees it.
 * A later click on a link to the current page, or a back/forward traversal,
 * also forgets it. Client only.
 * @param {number} [maxAge]
 * @returns {URL | null}
 */
export function takeLinkClick(maxAge = 15000) {
  const url = peekLinkClick(maxAge);
  linkClick = null;
  return url;
}

/**
 * Like takeLinkClick, but keeps the record, so the page's engine still reads
 * it when it mounts. For readers that must not change what the engine sees
 * (RouteEffects' focus step). Client only.
 * @param {number} [maxAge]
 * @returns {URL | null}
 */
export function peekLinkClick(maxAge = 15000) {
  return linkClick && performance.now() - linkClick.at <= maxAge ? linkClick.url : null;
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
