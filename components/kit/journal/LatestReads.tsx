import Link from 'next/link';
import type { KitPost } from '@/lib/kit/data';
import { categoryLabel } from './shared';
import { listImage, postDate } from './format';

/** Three columns of the panel, one column on phones. A column is (100vw - 2 * --side - 2 * 2vw) / 3
    (main.css .issuegrid: 2vw gaps; --side is 6.5vw from 338px to 2308px wide), which is 27.67vw;
    27.6vw keeps the slot at or just under the rendered column, so 1440px picks 400w at DPR 1. */
const ISSUE_SIZES = '(max-width: 760px) 88vw, 27.6vw';

/**
 * The home page's "Latest reads" (kit app.js:27 and :63, section.panel.latest with .issuegrid),
 * with internal links. `posts` are the reads to show; `total` is the size of the journal.
 */
export default function LatestReads({ posts, total }: { posts: KitPost[]; total: number }) {
  if (!posts.length) return null;
  return (
    <section className="panel latest">
      <div className="between"><h2>Latest <em>reads.</em></h2><Link className="under" href="/articles">{`All ${total} articles`}</Link></div>
      <div className="issuegrid">
        {posts.map((post) => {
          const image = listImage(post);
          return (
            <Link key={post.slug} className="issue" href={`/articles/${post.slug}`}>
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element -- sized by the kit's .issue CSS
                <img src={image.src} srcSet={image.srcSet} sizes={ISSUE_SIZES} alt="" loading="lazy" decoding="async" />
              ) : null}
              <span className="meta">{`${categoryLabel(post.category)}   /   ${postDate(post.publishedAt).label}`}</span>
              <h3>{post.title}</h3>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
