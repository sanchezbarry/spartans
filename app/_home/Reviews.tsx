import { testimonials } from '@/lib/testimonials';
import ReviewQuote from './ReviewQuote';
import ReviewsControls from './ReviewsControls';

/**
 * Reviews range from a few words to over 600 characters. Short ones are set
 * as larger pull quotes and long ones get a wider column, so every column is
 * a similar height and the rail (as tall as its tallest review) leaves little
 * empty space under the rest. Below 1700px the longest quotes are also
 * clamped, with line counts tuned per width (home.css, ReviewQuote).
 */
const SHORT_REVIEW = 160;
const LONG_REVIEW = 340;

function cardClass(text: string): string {
  if (text.length <= SHORT_REVIEW) return 'rv-card rv-short';
  if (text.length > LONG_REVIEW) return 'rv-card rv-long';
  return 'rv-card';
}

/**
 * Client reviews (owner decision 2): the reviews from lib/testimonials.ts that
 * the old home page showed in components/Testimonials.tsx, with the same
 * heading, rating line and attribution, set in the kit's editorial language.
 * The kit has no design for this section.
 *
 * Every review is server-rendered once, as a <figure> with its quote and
 * attribution, in a horizontally scrolling rail: no images, no animation, no
 * duplicates. A quote the clamp cuts gets a "Read more" toggle. The rail
 * scrolls by touch, trackpad, keyboard (it is focusable) or the arrow
 * buttons, which work like the line-up's .teamTools above.
 */
export default function Reviews() {
  return (
    <section className="panel rv" aria-labelledby="rvTitle">
      <div className="rv-head">
        <div>
          <span className="kicker">Client success</span>
          <h2 id="rvTitle">Trusted by <em>thousands.</em></h2>
        </div>
        <div className="rv-stats">
          <p><em>5/5</em><span className="meta">Average client rating</span></p>
          <p><em>1,000+</em><span className="meta">Families served</span></p>
        </div>
      </div>
      <div className="rv-tools">
        <span className="meta">{`${testimonials.length} client reviews`}</span>
        <ReviewsControls rail="rvRail" />
      </div>
      <div id="rvRail" className="rv-rail" role="region" aria-label="Client reviews" tabIndex={0}>
        {testimonials.map((t, i) => (
          <figure key={i} className={cardClass(t.text)}>
            <ReviewQuote text={t.text} />
            <figcaption>
              {t.name}
              {t.role ? <span className="rv-role">{t.role}</span> : null}
              <span className="meta">{t.advisor ? `Advised by ${t.advisor}` : 'Verified client review'}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
