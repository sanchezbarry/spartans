/* Events page (/events) mount: what the kit's render() in app.js does for
   #events, with the year rail generalised to the years Sanity returns.
   Client only; nothing runs at import time. */
import { initMotion, isQuiet } from './runtime.js';
import { mountScenes } from './scene.js';
import { requestedHash } from './dom.js';

/**
 * Mount the events page engines on the server-rendered eventHub() markup.
 *
 * - mountScenes: the WebGL city glow on `canvas#event-glow`.
 * - Year rail `<div class="tabs" id="years">` with
 *   `<button aria-pressed data-key="i" data-year="2026">` (newest first) and
 *   sections `<section class="reelYear" id="y2026">`: a click presses the year
 *   and scrolls to its section; scrolling presses the last year whose section
 *   top is within 42% of the viewport height (kit navYears()).
 * - `#seeEvents` scrolls to `#past`.
 * - A `#y<year>` URL hash presses that year and scrolls to it instantly. On
 *   a client navigation the hash is the one the clicked link asked for
 *   (dom.js requestedHash); the address bar is corrected with
 *   history.replaceState when the Next router carried an older hash into it.
 *
 * @returns {() => void} cleanup
 */
export function mountEvents() {
  initMotion();
  const offs = [mountScenes()];

  // app.js:184-191 navYears(), generalised to data-year.
  const rail = document.querySelector('#years');
  const buttons = rail ? Array.from(rail.querySelectorAll('button[data-year]')) : [];
  const years = buttons.map((b) => b.dataset.year);
  const setYear = (y) => buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.year === y)));
  const yearsOnScroll = () => {
    let which = years[0];
    for (let y of years) {
      const section = document.getElementById('y' + y);
      if (section && section.getBoundingClientRect().top <= innerHeight * .42) which = y;
    }
    setYear(which);
  };
  if (rail && years.length) {
    rail.onclick = (e) => {
      const b = e.target.closest('button[data-year]');
      if (b) {
        let y = b.dataset.year;
        setYear(y);
        document.getElementById('y' + y)?.scrollIntoView({ behavior: isQuiet() ? 'instant' : 'smooth' });
      }
    };
    window.addEventListener('scroll', yearsOnScroll, { passive: true });
    offs.push(() => {
      rail.onclick = null;
      window.removeEventListener('scroll', yearsOnScroll);
    });
  }

  // app.js:228
  const see = document.querySelector('#seeEvents');
  if (see) {
    see.onclick = () => document.querySelector('#past')?.scrollIntoView({ behavior: isQuiet() ? 'instant' : 'smooth' });
    offs.push(() => {
      see.onclick = null;
    });
  }

  // app.js:249 `#events/<year>` became `/events#y<year>`.
  if (years.length) {
    // port: the hash the visitor's link asked for (see dom.js requestedHash).
    const requested = requestedHash();
    if (requested !== location.hash) history.replaceState(null, '', location.pathname + location.search + requested);
    const hash = /^#y(\d+)$/.exec(requested);
    const target = hash && years.includes(hash[1]) ? document.getElementById('y' + hash[1]) : null;
    if (target) {
      setYear(hash[1]);
      target.scrollIntoView({ behavior: 'instant' });
    } else yearsOnScroll(); // port: sync the rail if the page mounts already scrolled
  }

  return () => {
    for (const off of offs.splice(0)) off();
  };
}
