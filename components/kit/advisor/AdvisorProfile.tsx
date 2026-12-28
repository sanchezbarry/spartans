import Link from 'next/link'

import type { KitAdvisor } from '@/lib/kit/data'

/** A bio may hold several paragraphs separated by line breaks. */
function paragraphs(text: string): string[] {
  return text.split(/\n+/).map((p) => p.trim()).filter(Boolean)
}

/**
 * Typographic quotes for the straight ASCII ones typed in Sanity, by context: a mark at the start
 * or after a space, bracket or dash opens (“ ‘), any other closes (” ’), so an apostrophe between
 * letters becomes ’. Every quote field holds its own marks and some are followed by an attribution
 * ('"…a long time ago." — Warren Buffett'), so the marks are converted in place, never stripped
 * and re-added. Marks that are already curly are left as they are.
 */
function smartQuotes(text: string): string {
  return text.replace(/["']/g, (mark, at: number) => {
    const opens = at === 0 || /[\s([{—–-]/.test(text[at - 1])
    if (mark === '"') return opens ? '“' : '”'
    return opens ? '‘' : '’'
  })
}

/**
 * The full profile below the kit view on /advisor/<slug> (#profile): bio, quote, credentials
 * and the advisor's own contact channels. Not in the kit; styled in its language (profile.css).
 * Contact links use the same formats as the previous advisor page.
 */
export default function AdvisorProfile({ advisor: a }: { advisor: KitAdvisor }) {
  const bio = paragraphs(a.bio)
  const channels: { label: string; href: string; text: string; external?: boolean }[] = []
  if (a.whatsapp) channels.push({ label: 'WhatsApp', href: a.whatsapp, text: `Message ${a.shortName}`, external: true })
  if (a.email) channels.push({ label: 'Email', href: `mailto:${a.email}`, text: a.email })
  if (a.phone) channels.push({ label: 'Call', href: `tel:${a.phone.replace(/\s/g, '')}`, text: a.phone })

  return (
    <section className="panel adv-profile" id="profile" tabIndex={-1} aria-labelledby="adv-profile-title">
      <span className="kicker">Full profile</span>
      <div className="adv-profileGrid">
        <div className="adv-bio">
          <h2 id="adv-profile-title">About <em>{a.shortName}.</em></h2>
          {bio.map((p, i) => <p key={i}>{p}</p>)}
        </div>
        <div className="adv-facts">
          {a.quote ? (
            <blockquote className="adv-quote">
              <p>{smartQuotes(a.quote)}</p>
            </blockquote>
          ) : null}
          {a.credentials.length > 0 ? (
            <div className="adv-fact">
              <h3 className="adv-label">At a glance</h3>
              <ul className="adv-creds">
                {a.credentials.map((c, i) => <li key={i}>{c}</li>)}
              </ul>
            </div>
          ) : null}
          <div className="adv-fact">
            <h3 className="adv-label">Contact {a.shortName}</h3>
            <div className="adv-reach">
              {channels.length > 0 ? (
                channels.map((c) => (
                  <a
                    key={c.label}
                    className="adv-channel"
                    href={c.href}
                    {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    <span className="meta">{c.label}</span>
                    <span className="adv-channelText">{c.text}</span>
                    <span className="adv-arrow" aria-hidden="true">{c.external ? '↗' : '→'}</span>
                  </a>
                ))
              ) : (
                <Link className="adv-channel" href={`/coffee/${a.slug}`}>
                  <span className="meta">Coffee</span>
                  <span className="adv-channelText">Book a coffee with {a.shortName}</span>
                  <span className="adv-arrow" aria-hidden="true">→</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
