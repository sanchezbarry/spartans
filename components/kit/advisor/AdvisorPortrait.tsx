'use client'

/**
 * The advisor's portrait in the people() view (.profileImg), fetched at high priority.
 *
 * A client component on purpose, like components/kit/journal/CoverImage.tsx. React's
 * server-component renderer turns every non-lazy <img> it renders into a preload hint in the
 * route's RSC payload, and Next applies a route's hints whenever it prefetches that route. The
 * header, footer, roster and Previous/Next links all prefetch /team and /advisor/<slug>, so
 * rendered from the server component, every one of those portraits was downloaded at high
 * priority on pages that never show it ("preloaded but not used"). From here it is still
 * server-rendered, and the HTML renderer still preloads it on a direct visit, but prefetches
 * carry no image hint. The markup is unchanged.
 */
export default function AdvisorPortrait({ src, alt }: { src: string; alt: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- kit CSS sizes this image
  return <img src={src} alt={alt} fetchPriority="high" />
}
