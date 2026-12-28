/* iSPARTANS page (/ispartans) mount: what the kit's render() in app.js does
   for #membership. Client only; nothing runs at import time. */
import { initMotion, isQuiet } from './runtime.js';

/**
 * Mount the pass card behaviours on the server-rendered wallet() markup.
 *
 * - `.passStage` tilts the pass toward the pointer through the `--turn` and
 *   `--pitch` custom properties (not while motion is paused).
 * - `#passFlip` toggles `.passStage.onBack`, its own text
 *   ("Turn pass over" / "View front") and `aria-pressed`.
 *
 * @returns {() => void} cleanup
 */
export function mountMembership() {
  initMotion();
  const offs = [];

  // app.js:240
  const s = document.querySelector('.passStage');
  if (s) {
    s.onpointermove = (e) => {
      if (isQuiet()) return;
      let r = s.getBoundingClientRect();
      s.style.setProperty('--turn', ((e.clientX - r.left) / r.width - .5) * 38 + 'deg');
      s.style.setProperty('--pitch', -((e.clientY - r.top) / r.height - .5) * 27 + 'deg');
    };
    // port: the kit removed the whole style attribute
    s.onpointerleave = () => {
      s.style.removeProperty('--turn');
      s.style.removeProperty('--pitch');
    };
    offs.push(() => {
      s.onpointermove = null;
      s.onpointerleave = null;
      s.style.removeProperty('--turn');
      s.style.removeProperty('--pitch');
    });
  }

  // app.js:255
  const flip = document.querySelector('#passFlip');
  if (flip) {
    flip.onclick = () => {
      let back = !!s?.classList.toggle('onBack');
      flip.textContent = back ? 'View front' : 'Turn pass over';
      flip.setAttribute('aria-pressed', String(back));
    };
    offs.push(() => {
      flip.onclick = null;
      if (s?.classList.contains('onBack')) {
        s.classList.remove('onBack');
        flip.textContent = 'Turn pass over';
        flip.setAttribute('aria-pressed', 'false');
      }
    });
  }

  return () => {
    for (const off of offs.splice(0)) off();
  };
}
