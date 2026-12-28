import type { KitAdvisor, KitTestimonial } from '@/lib/kit/data'
import { resizeImage } from '@/lib/kit/data'
import HashLink from './HashLink'
import ShowFewer from './ShowFewer'

/**
 * Testimonials shown before "Show all". The rest stay in the page, inside a <details>, which
 * closes from its summary or from "Show fewer testimonials" at the end of the list.
 */
const FIRST = 6

/** Gold stars. Read as "Rated n out of 5" unless `decorative` (the number is shown beside them). */
function Stars({ rating, decorative = false }: { rating: number; decorative?: boolean }) {
  const r = Math.max(0, Math.min(5, Math.round(rating)))
  const a11y = decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': `Rated ${r} out of 5` }
  return (
    <span className="adv-stars" {...a11y}>
      <span aria-hidden="true">{'★'.repeat(r)}</span>
      <span className="adv-starsOff" aria-hidden="true">{'★'.repeat(5 - r)}</span>
    </span>
  )
}

function Review({ t }: { t: KitTestimonial }) {
  return (
    <li className="adv-review">
      <figure>
        {t.photo?.url ? (
          // eslint-disable-next-line @next/next/no-img-element -- small Sanity CDN image sized by CSS
          <img
            className="adv-reviewImg"
            src={resizeImage(t.photo.url, { w: 480, h: 360, fit: 'crop' })}
            alt=""
            loading="lazy"
            decoding="async"
          />
        ) : null}
        {t.rating ? <Stars rating={t.rating} /> : null}
        {t.heading ? <h3>{t.heading}</h3> : null}
        <blockquote>
          <p>{t.quote}</p>
        </blockquote>
        <figcaption>
          <strong>{t.clientName}</strong>
          {t.clientTitle ? <span className="meta">{t.clientTitle}</span> : null}
        </figcaption>
      </figure>
    </li>
  )
}

/**
 * Approved testimonials for one advisor (getApprovedTestimonials only ever returns
 * approved == true), with the count and the average of their genuine star ratings, or an
 * empty state. Not in the kit; styled in its language (profile.css).
 */
export default function AdvisorTestimonials({
  advisor,
  testimonials,
}: {
  advisor: KitAdvisor
  testimonials: KitTestimonial[]
}) {
  const count = testimonials.length
  const rated = testimonials.filter((t) => typeof t.rating === 'number' && t.rating > 0)
  const average = rated.length ? rated.reduce((sum, t) => sum + (t.rating ?? 0), 0) / rated.length : 0
  const first = testimonials.slice(0, FIRST)
  const rest = testimonials.slice(FIRST)

  return (
    <section className="panel adv-reviews" id="testimonials" aria-labelledby="adv-reviews-title">
      <div className="between adv-reviewsHead">
        <div>
          <span className="kicker">Client stories</span>
          <h2 id="adv-reviews-title">What clients <em>say.</em></h2>
        </div>
        {count > 0 ? (
          <div className="adv-score">
            {rated.length > 0 ? (
              <>
                <strong>
                  <span className="adv-sr">Average rating </span>
                  {average.toFixed(1)}
                  <span className="adv-sr"> out of 5</span>
                </strong>
                <Stars rating={average} decorative />
              </>
            ) : null}
            <span className="meta">
              {count} verified testimonial{count === 1 ? '' : 's'}
            </span>
          </div>
        ) : null}
      </div>
      {count === 0 ? (
        <div className="adv-empty">
          <p>No testimonials yet. Be the first to share your experience with {advisor.shortName}.</p>
          <HashLink className="under" href="#leave-testimonial">Leave a testimonial</HashLink>
        </div>
      ) : (
        <>
          <ul className="adv-reviewList">
            {first.map((t) => <Review key={t._id} t={t} />)}
          </ul>
          {rest.length > 0 ? (
            <details className="adv-more">
              <summary>
                <span className="adv-moreOpen">Show all {count} testimonials</span>
                <span className="adv-moreClose">Show fewer testimonials</span>
              </summary>
              <ul className="adv-reviewList">
                {rest.map((t) => <Review key={t._id} t={t} />)}
              </ul>
              <ShowFewer />
            </details>
          ) : null}
        </>
      )}
    </section>
  )
}
