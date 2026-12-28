/* DOM helpers shared by the kit engine ports. Client only: every function
   touches the DOM when called, never at import time. */
import { peekLinkClick, takeLinkClick } from './runtime.js';

/**
 * The last fragment of a URL hash: '#portal' for '#portal#portal', '' for ''.
 * Next 16.2 can append a link's hash to an older cached one (runtime.js
 * watchLinks); the fragment the link asked for is always the last one.
 * @param {string} hash
 * @returns {string}
 */
export const lastFragment = (hash) => hash.slice(Math.max(0, hash.lastIndexOf('#')));

/**
 * The hash the visitor asked for on arriving at this page: the hash of the
 * link they just clicked, when that link points at this page (path and query),
 * else the last fragment of `location.hash` (a hard load, the back button or
 * a programmatic navigation). Reads, and so forgets, the recorded click.
 * Call it once per mount, then put the answer in the address bar with
 * `history.replaceState` when it differs from `location.hash`, so a remount
 * reads the same hash.
 *
 * `keep: true` reads the click without forgetting it, for code that runs
 * beside the page's engine on arrival and must leave the engine the same
 * answer (RouteEffects' focus step).
 * @param {{ keep?: boolean }} [options]
 * @returns {string}
 */
export function requestedHash({ keep = false } = {}) {
  const url = keep ? peekLinkClick() : takeLinkClick();
  if (url && url.pathname === location.pathname && url.search === location.search) return url.hash;
  return lastFragment(location.hash);
}

/** Kit app.js `$`. @param {string} s @returns {any} */
export const $ = (s) => document.querySelector(s);

/** Kit app.js `$$`. @param {string} s @returns {any[]} */
export const $$ = (s) => Array.from(document.querySelectorAll(s));

/**
 * Swap a server-rendered canvas for a fresh `cloneNode(false)` copy before a
 * context is created on it. React Strict Mode mounts twice and a lost WebGL
 * context cannot be reused, so every mount draws on its own clone. The
 * original element is kept so cleanup can put it back with `restoreCanvas`,
 * which leaves the DOM exactly as React rendered it.
 * @template {Element | null | undefined} T
 * @param {T} canvas
 * @returns {T}
 */
export function freshCanvas(canvas) {
  if (!canvas || !canvas.parentNode) return canvas;
  const fresh = /** @type {T} */ (canvas.cloneNode(false));
  canvas.replaceWith(/** @type {Element} */ (fresh));
  return fresh;
}

/**
 * Put the original canvas back in place of the clone (or the clone's own
 * replacement, after a software fallback). Safe on detached subtrees.
 * @param {Element | null | undefined} current
 * @param {Element | null | undefined} original
 */
export function restoreCanvas(current, original) {
  if (!current || !original || current === original || !current.parentNode) return;
  current.replaceWith(original);
}

/**
 * Kit app.js `bindTabs()`: a `.tabs` group of `<button data-key>` whose
 * aria-pressed follows the selection. Calls `handler(initial)` once.
 * Returns a function that unbinds the click handler.
 * @param {string} selector
 * @param {(key: number) => void} handler
 * @param {number} [initial]
 * @returns {() => void}
 */
export function bindTabs(selector, handler, initial = 0) {
  const group = $(selector);
  if (!group) return () => {};
  group.onclick = (e) => {
    let b = e.target.closest('button');
    if (!b) return;
    for (let el of group.children) el.setAttribute('aria-pressed', el === b);
    handler(Number(b.dataset.key));
  };
  handler(initial);
  return () => {
    group.onclick = null;
  };
}
