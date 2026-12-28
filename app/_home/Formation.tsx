import Link from 'next/link';
import { resizeImage, type KitAdvisor } from '@/lib/kit/data';

/** The line-up's portraits are tall crops (kit .lineup: up to 652px high, object-fit: cover). */
const LINEUP_WIDTH = 640;

/**
 * The kit's formation() (app.js:146-151): "About SPARTANS" and the advisor
 * line-up, in roster order. The home engine binds #prevAdvisor, #nextAdvisor
 * and the rail's arrow keys (scene.js pageMotion), so those buttons stay
 * static markup. With no advisors (an empty dataset), the rail and its
 * buttons are left out; the engine skips them when absent.
 */
export default function Formation({ advisors }: { advisors: KitAdvisor[] }) {
  return (
    <section className="human panel">
      <span className="kicker">About SPARTANS</span>
      <h2>An advisor you will be proud to have by your side, <em>through every stage in life.</em></h2>
      <div className="teamTools">
        <div><Link className="under" href="/about">Our Story</Link>{' '}<Link className="under" href="/team">Meet the Team</Link></div>
        {advisors.length ? (
          <div><button id="prevAdvisor" aria-label="Previous advisors" aria-controls="advisors">←</button><button id="nextAdvisor" aria-label="More advisors" aria-controls="advisors">→</button></div>
        ) : null}
      </div>
      {advisors.length ? (
        <div id="advisors" className="lineup" role="region" aria-label="Meet our advisors">
          {advisors.map((a) => (
            <Link key={a.slug} href={`/advisor/${a.slug}`} aria-label={a.name}>
              {/* eslint-disable-next-line @next/next/no-img-element -- sized by the kit's .lineup CSS; the link carries the name */}
              <img src={resizeImage(a.photo.url, { w: LINEUP_WIDTH })} alt="" loading="lazy" decoding="async" />
              <span>{a.shortName}</span>
            </Link>
          ))}
        </div>
      ) : null}
    </section>
  );
}
