import Link from 'next/link'
import type { CSSProperties } from 'react'

import type { KitAdvisor } from '@/lib/kit/data'
import { resizeImage } from '@/lib/kit/data'
import AdvisorPortrait from './AdvisorPortrait'
import HashLink from './HashLink'
import TeamEngine from './TeamEngine'

interface AdvisorViewProps {
  /** Every advisor in roster order (getAdvisors()). */
  advisors: KitAdvisor[]
  /** Index of the advisor to show. /team shows 0, like the kit's people() without a slug. */
  index: number
  /**
   * Where the kit's "Full profile" link goes: '#profile' on /advisor/<slug> (the section below),
   * '/advisor/<slug>#profile' on /team.
   */
  fullProfileHref: `#${string}` | `/${string}`
}

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * The kit's people(slug) view (app.js:93) with profileDetail (app.js:152), server-rendered.
 * The team engine (roster scroll, --shine, #shareBio) mounts on this markup; React renders
 * #shareBio, #shareNote and .profileImg once and never gives them handlers or state.
 */
export default function AdvisorView({ advisors, index, fullProfileHref }: AdvisorViewProps) {
  const a = advisors[index]
  const count = advisors.length
  const prev = advisors[(index + count - 1) % count]
  const next = advisors[(index + 1) % count]
  const coffee = `/coffee/${a.slug}`

  return (
    <>
      <section className="profiles panel" style={{ '--hue': a.hue } as CSSProperties}>
        <div className="profile">
          <div className="profileImg">
            <div className="engraving" aria-hidden="true">{a.shortName.toUpperCase()}</div>
            {/* A client component, so prefetching this route carries no image preload hint. */}
            <AdvisorPortrait src={a.photo.url} alt={a.photo.alt} />
            <span className="meta">{a.role}</span>
          </div>
          <div className="bio">
            <div className="kicker">Our team &nbsp; / &nbsp; {pad(index + 1)} of {count}</div>
            <h1>{a.name}</h1>
            {a.headline ? <h3>{a.headline}</h3> : null}
            {a.story ? <p>{a.story}</p> : null}
            {a.focus ? <div className="focus">{a.focus}</div> : null}
            <div className="actions">
              <Link className="primary" href={coffee}>Meet {a.shortName}</Link>
              {fullProfileHref.startsWith('#') ? (
                <HashLink className="under" href={fullProfileHref as `#${string}`}>Full profile</HashLink>
              ) : (
                <Link className="under" href={fullProfileHref}>Full profile</Link>
              )}
            </div>
          </div>
        </div>
        <div className="between rosterHead">
          <span className="meta">Choose your advisor</span>
          <div>
            <Link className="under" href={`/advisor/${prev.slug}`}>Previous</Link>
            <Link className="under" href={`/advisor/${next.slug}`}>Next</Link>
          </div>
        </div>
        <div className="roster" aria-label="Advisor profiles">
          {advisors.map((who, n) => (
            <Link key={who.slug} href={`/advisor/${who.slug}`} aria-current={n === index ? 'true' : 'false'}>
              {/* eslint-disable-next-line @next/next/no-img-element -- kit CSS sizes this image */}
              <img src={resizeImage(who.photo.url, { w: 320 })} alt="" loading="lazy" decoding="async" />
              <span>{who.name}</span>
            </Link>
          ))}
        </div>
        <div className="profileDetail">
          {a.question ? (
            <>
              <span className="kicker">A question for {a.shortName}</span>
              <h2>“{a.question}”</h2>
            </>
          ) : null}
          <div className="actions">
            <Link className="primary" href={coffee}>Ask {a.shortName}</Link>
            <button className="under" id="shareBio">Copy profile link</button>
            <span role="status" id="shareNote"></span>
          </div>
        </div>
      </section>
      <TeamEngine slug={a.slug} />
    </>
  )
}
