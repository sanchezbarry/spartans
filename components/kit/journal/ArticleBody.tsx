import type { ReactNode } from 'react';
import Link from 'next/link';
import { PortableText, type PortableTextComponents } from '@portabletext/react';
import type { PortableTextBlock } from '@/lib/sanity';
import { imageTiles, responsive } from './format';

/** The reading column: 46rem, or the full panel width (88vw at most) on narrow screens. */
const COLUMN_SIZES = '(max-width: 846px) 88vw, 736px';
/** Body images are 1080 px wide originals today; these cover 1x to 3x screens. */
const BODY_WIDTHS = [540, 810, 1080, 1600];

interface BodyImageValue {
  url?: string | null;
  alt?: string | null;
  caption?: string | null;
}

/** A body image (the post schema's `image` member, with alt and caption). Tall infographics are tiled. */
function BodyImage({ value }: { value: BodyImageValue }) {
  const url = value?.url;
  // An image block whose asset is missing (one live post has one) renders nothing.
  if (!url) return null;
  const alt = value.alt?.trim() ?? '';
  const caption = value.caption?.trim();
  const tiles = imageTiles(url, BODY_WIDTHS);
  const single = tiles ? null : responsive(url.split('?')[0], BODY_WIDTHS);
  return (
    <figure>
      {tiles ? (
        // One image cut into tiles for the CDN; the wrapper carries its alt text.
        <div className="jr-tiles" {...(alt ? { role: 'img', 'aria-label': alt } : {})}>
          {tiles.map((tile) => (
            // eslint-disable-next-line @next/next/no-img-element -- Sanity CDN tiles, sized by prose.css
            <img
              key={tile.src}
              src={tile.src}
              srcSet={tile.srcSet}
              sizes={COLUMN_SIZES}
              width={tile.width}
              height={tile.height}
              style={{ aspectRatio: `${tile.width} / ${tile.height}`, marginTop: tile.marginTop }}
              alt=""
              loading="lazy"
              decoding="async"
            />
          ))}
        </div>
      ) : single ? (
        // eslint-disable-next-line @next/next/no-img-element -- Sanity CDN image, sized by prose.css
        <img src={single.src} srcSet={single.srcSet} sizes={COLUMN_SIZES} alt={alt} loading="lazy" decoding="async" />
      ) : null}
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

interface SpanLike {
  _type?: string;
  text?: string;
}

interface BlockLike {
  _type?: string;
  style?: string;
  listItem?: string;
  url?: string | null;
  children?: SpanLike[];
}

/** True for a text block with no visible text (editors leave empty paragraphs behind). */
function isEmptyBlock(value: { children?: SpanLike[] }) {
  return (value.children ?? []).every((child) => child._type === 'span' && !child.text?.trim());
}

/** False for blocks that would render nothing: an image whose asset is gone, an empty paragraph. */
function rendersSomething(block: BlockLike) {
  if (block._type === 'image') return Boolean(block.url);
  if (block._type === 'block' && !block.listItem && (block.style ?? 'normal') === 'normal') return !isEmptyBlock(block);
  return true;
}

/** Links to this site, written in full by an editor. */
const THIS_SITE = /^https?:\/\/(?:www\.)?spartansadvisors\.com(?=[/?#]|$)/i;

/**
 * Links in the body: pages of this site navigate in place (written in full or as a path),
 * mail, phone and in-page links open as usual, and other sites open in a new tab.
 */
function BodyLink({ href, children }: { href?: string; children: ReactNode }) {
  if (!href) return <>{children}</>;
  const rest = href.replace(THIS_SITE, '');
  const path = rest === href ? href : `/${rest.replace(/^\//, '')}`;
  if (/^\/(?!\/)/.test(path)) return <Link href={path}>{children}</Link>;
  if (/^(?:[#?]|mailto:|tel:)/i.test(path)) return <a href={path}>{children}</a>;
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

const components: PortableTextComponents = {
  types: {
    image: ({ value }) => <BodyImage value={value as BodyImageValue} />,
  },
  block: {
    normal: ({ children }) => <p>{children}</p>,
    h2: ({ children }) => <h2>{children}</h2>,
    h3: ({ children }) => <h3>{children}</h3>,
    blockquote: ({ children }) => <blockquote>{children}</blockquote>,
  },
  list: {
    bullet: ({ children }) => <ul>{children}</ul>,
    number: ({ children }) => <ol>{children}</ol>,
  },
  listItem: {
    bullet: ({ children }) => <li>{children}</li>,
    number: ({ children }) => <li>{children}</li>,
  },
  marks: {
    strong: ({ children }) => <strong>{children}</strong>,
    em: ({ children }) => <em>{children}</em>,
    link: ({ children, value }) => <BodyLink href={(value as { href?: string } | undefined)?.href}>{children}</BodyLink>,
  },
};

/**
 * The post body (Portable Text) in the journal's long-form typography (app/kit/prose.css).
 * Renders nothing when no block has content (one live post's only block is a missing image).
 */
export default function ArticleBody({ value }: { value: PortableTextBlock[] }) {
  const blocks = (value ?? []).filter(rendersSomething);
  if (!blocks.length) return null;
  return (
    <div className="jr-prose">
      <PortableText value={blocks} components={components} />
    </div>
  );
}
