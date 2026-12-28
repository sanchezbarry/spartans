'use client';
/* eslint-disable @next/next/no-img-element -- kit markup: hidden texture sources that the story engine uploads to WebGL */

/**
 * The story's texture sources (kit story.js:7), in the engine's order:
 * formation, pass, beside.
 *
 * A client component on purpose. React's server-component renderer turns every
 * eager <img> it renders into a preload hint, and Next applies a route's hints
 * when it prefetches that route. Rendered from the server page, these 4.2 MB
 * were downloaded on every page whose header prefetched /about. Rendered here,
 * only /about's own server HTML preloads them. The markup is unchanged.
 */
export default function StoryPlates() {
  return (
    <div hidden>
      <img src="/kit/media/formation.png" alt="" />
      <img src="/kit/media/pass.jpg" alt="" />
      <img src="/kit/media/beside.jpg" alt="" />
    </div>
  );
}
