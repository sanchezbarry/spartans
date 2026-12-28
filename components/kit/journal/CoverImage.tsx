'use client';

/**
 * The article's cover: the largest image on the page, fetched at high priority.
 *
 * A client component on purpose. React's server-component renderer turns every non-lazy <img>
 * it renders into a preload hint in the route's RSC payload, and Next prefetches article links
 * (catalogue rows, related reads). Rendered from the server component, the cover of every
 * prefetched article was downloaded at high priority and never shown ("preloaded but not used").
 * From here it is still server-rendered, and the HTML renderer still preloads it on a direct
 * visit, but prefetches carry no image hint.
 */
export default function CoverImage({ src, srcSet, sizes, alt }: { src: string; srcSet: string; sizes: string; alt: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- Sanity CDN image, sized by article.css
  return <img src={src} srcSet={srcSet} sizes={sizes} alt={alt} fetchPriority="high" />;
}
