/* Team and advisor pages (/team, /advisor/<slug>) mount: what the kit's
   render() in app.js does for #team. Client only; nothing runs at import time. */
import { initMotion, isQuiet } from './runtime.js';

/**
 * Mount the advisor profile behaviours on the server-rendered people() markup.
 *
 * - `.roster` scrolls so `.roster a[aria-current=true]` is in view.
 * - `.profileImg` follows the pointer with the `--shine` custom property
 *   (not while motion is paused).
 * - `#shareBio` copies the page URL without its hash and reports in
 *   `#shareNote` ("Link copied", or the URL if the clipboard is unavailable).
 *
 * @returns {() => void} cleanup
 */
export function mountTeam() {
  initMotion();
  const offs = [];

  // app.js:241
  const roster = document.querySelector('.roster');
  const selected = roster?.querySelector('a[aria-current=true]');
  if (roster && selected) roster.scrollLeft = selected.offsetLeft - roster.offsetLeft - 55;

  // app.js:252
  const share = document.querySelector('#shareBio'), note = document.querySelector('#shareNote');
  if (share) {
    share.onclick = async () => {
      const url = location.href.split('#')[0];
      try {
        await navigator.clipboard.writeText(url);
        if (note) note.textContent = 'Link copied';
      } catch {
        if (note) note.textContent = url;
      }
    };
    offs.push(() => {
      share.onclick = null;
      if (note) note.textContent = '';
    });
  }

  // app.js:253
  const f = document.querySelector('.profileImg');
  if (f) {
    f.onpointermove = (e) => {
      if (isQuiet()) return;
      let b = f.getBoundingClientRect();
      f.style.setProperty('--shine', 100 * (e.clientX - b.left) / b.width + '%');
    };
    f.onpointerleave = () => f.style.removeProperty('--shine'); // port: kit removed the whole style attribute
    offs.push(() => {
      f.onpointermove = null;
      f.onpointerleave = null;
      f.style.removeProperty('--shine');
    });
  }

  return () => {
    for (const off of offs.splice(0)) off();
  };
}
