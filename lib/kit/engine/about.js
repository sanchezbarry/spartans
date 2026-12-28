/* About page (/about) mount: what the kit's render() in app.js does for
   #about. Client only; nothing runs at import time. */
import { initMotion, isQuiet } from './runtime.js';
import { pageMotion } from './scene.js';
import { mountStory } from './story.js';

/**
 * Mount the Our Story page engines on the server-rendered storyPage() markup.
 *
 * - pageMotion: the six-values orbit (`canvas#orbits`, `details.standard`).
 * - mountStory: the five-chapter WebGL screen (`.spTale`).
 * - `#ourStandard` scrolls to `#values` (smooth unless motion is paused).
 *
 * @returns {() => void} cleanup
 */
export function mountAbout() {
  initMotion();
  // app.js:245-246, same order as the kit: page extras first, then the story.
  const stopExtras = pageMotion(), stopStory = mountStory();
  // app.js:227
  const standard = document.querySelector('#ourStandard');
  if (standard) standard.onclick = () => document.querySelector('#values')?.scrollIntoView({ behavior: isQuiet() ? 'instant' : 'smooth' });
  return () => {
    stopExtras();
    stopStory();
    if (standard) standard.onclick = null;
  };
}
