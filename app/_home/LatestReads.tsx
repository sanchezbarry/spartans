import Link from 'next/link';
import { resizeImage, type KitPost } from '@/lib/kit/data';

const categoryLabels: Record<KitPost['category'], string> = {
  finance: 'Finance',
  lifestyle: 'Lifestyle',
  'current-affairs': 'Current Affairs',
  insurance: 'Insurance',
};

/** Kit dateLabel() (app.js:28): "12 Mar 2026". Fixed to Singapore time so the
    server's time zone cannot shift a post to the previous or next day. */
const dateFormat = new Intl.DateTimeFormat('en-SG', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Singapore',
});

function dateLabel(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '' : dateFormat.format(date);
}

/** Issue images fill a third of the page (kit .issue img, aspect 1.5). */
const ISSUE_WIDTH = 900;

/**
 * The kit's "Latest reads" panel (app.js:59) with previewArticles()
 * (app.js:27): the three newest posts, and a link to all of them. Left out
 * when there are no posts.
 */
export default function LatestReads({ posts }: { posts: KitPost[] }) {
  if (!posts.length) return null;
  return (
    <section className="panel latest">
      <div className="between">
        <h2>Latest <em>reads.</em></h2>
        <Link className="under" href="/articles">{`All ${posts.length} articles`}</Link>
      </div>
      <div className="issuegrid">
        {posts.slice(0, 3).map((post) => {
          const image = post.coverImage?.url ?? post.thumbnail?.url;
          const date = dateLabel(post.publishedAt);
          const category = categoryLabels[post.category] ?? '';
          return (
            <Link key={post._id} className="issue" href={`/articles/${post.slug}`}>
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element -- sized by the kit's .issue img CSS; the link carries the title
                <img src={resizeImage(image, { w: ISSUE_WIDTH })} alt="" loading="lazy" decoding="async" />
              ) : (
                <div className="symbol home-noImage" aria-hidden="true"></div>
              )}
              <span className="meta">{[category, date].filter(Boolean).join('   /   ')}</span>
              <h3>{post.title}</h3>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
