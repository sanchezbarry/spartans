/* Careers page (/careers) mount: what the kit's render() in app.js does for
   #careers. Client only; nothing runs at import time. */
import { initMotion } from './runtime.js';
import { mountSparty } from './sparty.js';

/**
 * Mount SPARTY on the server-rendered careers() markup
 * (`.careers .character` with the SPARTY <img> and a <canvas>).
 * @returns {() => void} cleanup
 */
export function mountCareers() {
  initMotion();
  return mountSparty();
}
