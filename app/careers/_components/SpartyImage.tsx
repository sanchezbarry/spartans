'use client';
/* eslint-disable @next/next/no-img-element -- kit markup: main.css sizes this <img>, and the SPARTY engine uploads it as a WebGL texture */

/**
 * SPARTY's design sheet (kit portrait('sparty'), app.js:7). The engine sets its
 * style.opacity, so it gets no React style prop.
 *
 * A client component on purpose. React's server-component renderer turns every
 * eager <img> it renders into a preload hint, and Next applies a route's hints
 * when it prefetches that route, so every page whose header prefetched /careers
 * downloaded this image. Rendered here, only /careers' own server HTML
 * preloads it. The markup is unchanged.
 */
export default function SpartyImage() {
  return <img src="/kit/media/sparty.webp" alt="SPARTY" />;
}
