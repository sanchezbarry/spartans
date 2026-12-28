import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Invitation from '@/components/kit/Invitation';
import PageTitle from '@/components/kit/PageTitle';
import ArticleBody from '@/components/kit/journal/ArticleBody';
import LatestReads from '@/components/kit/journal/LatestReads';
import ShareLinks from '@/components/kit/journal/ShareLinks';
import { postDate, responsive } from '@/components/kit/journal/format';
import { SITE, categoryLabel } from '@/components/kit/journal/shared';
import { getPost, getPostSlugs, getPosts } from '@/lib/kit/data';
// The stylesheets (app/kit/prose.css, ./article.css) are imported by ./layout.tsx.

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const slugs = await getPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  const title = post.seoTitle ?? post.title;
  const description = post.seoDescription ?? post.excerpt;
  // The original cover asset, as before (getPost returns a resized URL for the page itself).
  const image = post.coverImage?.url?.split('?')[0];
  return {
    title,
    description,
    openGraph: {
      title: `${title} | SPARTANS Advisors`,
      description,
      type: 'article',
      ...(image ? { images: [{ url: image }] } : {}),
    },
  };
}

/** The cover fills the reading column (46rem), or the panel on narrow screens. */
const COVER_SIZES = '(max-width: 846px) 88vw, 736px';
const COVER_WIDTHS = [640, 960, 1280, 1600];

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const [post, posts] = await Promise.all([getPost(slug), getPosts()]);
  if (!post) notFound();

  const { iso, label } = postDate(post.publishedAt);
  const cover = post.coverImage?.url ? responsive(post.coverImage.url, COVER_WIDTHS) : null;
  // The three newest other posts.
  const related = posts.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <>
      <article className="panel jr-article">
        <div className="jr-head">
          <PageTitle
            s={
              <span>
                {post.featured ? 'Featured   /   ' : ''}
                {categoryLabel(post.category)}
                {label ? <> &nbsp; / &nbsp; <time dateTime={iso}>{label}</time></> : null}
              </span>
            }
            t={post.title}
            p={post.excerpt}
          />
        </div>
        <div className="jr-body">
          <div className="jr-main">
            {cover ? (
              <figure className="jr-cover">
                {/* eslint-disable-next-line @next/next/no-img-element -- Sanity CDN image, sized by article.css */}
                <img src={cover.src} srcSet={cover.srcSet} sizes={COVER_SIZES} alt={post.coverImage?.alt ?? ''} fetchPriority="high" />
              </figure>
            ) : null}
            {post.body?.length ? <ArticleBody value={post.body} /> : null}
          </div>
          <aside className="jr-aside" aria-label="Share and browse">
            <ShareLinks title={post.title} url={`${SITE}/articles/${post.slug}`} />
            <Link className="under" href="/articles">All articles</Link>
          </aside>
        </div>
      </article>
      <LatestReads posts={related} total={posts.length} />
      <Invitation />
    </>
  );
}
