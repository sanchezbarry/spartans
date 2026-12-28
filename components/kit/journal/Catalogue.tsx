'use client';

import Link from 'next/link';
import { useState } from 'react';
import { TOPICS, type JournalRecord } from './shared';

/** The feature row's image is 42% of the panel, full width on phones; other rows are 100 or 60 px. */
const FEATURE_SIZES = '(max-width: 760px) 88vw, 37vw';
const ROW_SIZES = '(max-width: 760px) 60px, 100px';

/**
 * Kit library() tools and catalogue() (app.js:95-96, 231): the topic tabs, the search and
 * #publication. Renders a fragment, so the kit's tree inside section.library is unchanged.
 * The first render (on the server) is the full list under "All".
 */
export default function Catalogue({ records }: { records: JournalRecord[] }) {
  const [topic, setTopic] = useState(0);
  const [query, setQuery] = useState('');
  const total = records.length;
  const q = query.trim().toLowerCase();
  const list = records.filter(
    (a) => (!topic || a.category === TOPICS[topic]) && [a.title, a.category, a.date].join(' ').toLowerCase().includes(q),
  );

  return (
    <>
      <div className="between search">
        <div className="tabs" id="topics">
          {TOPICS.map((name, i) => (
            <button key={name} aria-pressed={i === topic} data-key={i} onClick={() => setTopic(i)}>{name}</button>
          ))}
        </div>
        <input
          id="search"
          type="search"
          placeholder={`Search ${total} articles`}
          aria-label="Search articles"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div id="publication" aria-live="polite">
        <div className="meta">{`${list.length} of ${total} articles`}</div>
        {list.length ? (
          list.map((a, i) => {
            const feature = !i && Boolean(a.image);
            return (
              <Link key={a.slug} href={`/articles/${a.slug}`} className={feature ? 'record feature' : 'record'}>
                {a.image ? (
                  // eslint-disable-next-line @next/next/no-img-element -- sized by the kit's .record CSS
                  <img
                    src={a.image.src}
                    srcSet={a.image.srcSet}
                    sizes={feature ? FEATURE_SIZES : ROW_SIZES}
                    alt=""
                    loading={a.index === 1 ? 'eager' : 'lazy'}
                    fetchPriority={a.index === 1 ? 'high' : undefined}
                    decoding="async"
                  />
                ) : (
                  <span className="articleIndex" aria-hidden="true">{String(a.index).padStart(2, '0')}</span>
                )}
                <div><span className="meta">{a.category}</span><h3>{a.title}</h3></div>
                <time dateTime={a.date || undefined}>{a.dateLabel}</time>
              </Link>
            );
          })
        ) : (
          <p>No matches. Try another topic or clear the search.</p>
        )}
      </div>
    </>
  );
}
