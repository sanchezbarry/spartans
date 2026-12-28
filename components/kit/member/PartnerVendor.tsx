import { Fragment } from 'react';
import type { PartnerView } from './types';

/** Editor text: one <p> per paragraph, its lines joined by <br>. */
function Paragraphs({ blocks }: { blocks: string[][] }) {
  return blocks.map((lines, i) => (
    <p key={i}>
      {lines.map((line, j) => (
        <Fragment key={j}>
          {j > 0 ? <br /> : null}
          {line}
        </Fragment>
      ))}
    </p>
  ));
}

/**
 * One partner in the kit's #shops list (app.js:198): a details.vendor whose
 * summary is the kit's (category, name, offer). The expanded body replaces the
 * kit's one-line "Current directory" note with the partner information from
 * Sanity that the previous partners page showed in its modal: images, company
 * profile, what SPARTANS members enjoy, terms and conditions, and links.
 */
export default function PartnerVendor({ partner: p }: { partner: PartnerView }) {
  const several = p.media.length > 1;
  return (
    <details className="vendor">
      <summary>
        <div>
          <span className="meta">{p.category}</span>
          <h3>{p.name}</h3>
        </div>
        <strong>{p.offer}</strong>
      </summary>
      <div className="mbr-detail">
        <div className="mbr-about">
          {p.profile ? <p className="mbr-profile">{p.profile}</p> : null}
          {p.media.length ? (
            <div
              className="mbr-strip"
              {...(several ? { role: 'region', 'aria-label': `${p.name} photos`, tabIndex: 0 } : {})}
            >
              {p.media.map((m, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} src={m.src} alt={m.alt} width={m.width} height={m.height} loading="lazy" decoding="async" />
              ))}
            </div>
          ) : null}
          {p.links.length ? (
            <div className="actions mbr-links">
              {p.links.map((l, i) => (
                <a
                  key={i}
                  className="under"
                  href={l.href}
                  aria-label={l.name}
                  {...(l.external ? { target: '_blank', rel: 'noopener' } : {})}
                >
                  {l.label}
                </a>
              ))}
            </div>
          ) : null}
        </div>
        <div className="mbr-deal">
          {p.enjoy.length ? (
            <div className="mbr-enjoy">
              <span className="kicker">SPARTANS members enjoy</span>
              <Paragraphs blocks={p.enjoy} />
            </div>
          ) : null}
          <div className="mbr-terms">
            <span className="meta">Terms and conditions</span>
            <Paragraphs blocks={p.terms} />
            <p>Check availability and exclusions directly with {p.name} before ordering.</p>
          </div>
        </div>
      </div>
    </details>
  );
}
