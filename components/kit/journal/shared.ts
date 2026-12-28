/**
 * Journal (articles, article pages, legal pages, 404): constants and types that are safe on the
 * client and the server. Server-only helpers live in ./format.ts.
 */

/** Kit app.js:94 `cats`, in the kit's order. Index 0 is "All". */
export const TOPICS = ['All', 'Finance', 'Lifestyle', 'Current Affairs', 'Insurance'] as const

/** Sanity post category slugs and the labels the kit shows for them. */
const CATEGORY_LABELS: Record<string, string> = {
  finance: 'Finance',
  lifestyle: 'Lifestyle',
  'current-affairs': 'Current Affairs',
  insurance: 'Insurance',
}

export function categoryLabel(slug: string): string {
  return CATEGORY_LABELS[slug] ?? slug
}

/**
 * The public site (kit app.js:3 `site`). Share links use the canonical article URL, so a link
 * shared from a preview deployment still points at the live article.
 */
export const SITE = 'https://www.spartansadvisors.com'

/** A responsive image built on the server from a Sanity CDN URL. */
export interface JournalImage {
  src: string
  srcSet: string
}

/** One row of the kit's catalogue() (app.js:96), prepared on the server. */
export interface JournalRecord {
  slug: string
  title: string
  /** Category label, e.g. 'Current Affairs' (the kit's a.category). */
  category: string
  /** 'YYYY-MM-DD' in Singapore time: the kit's a.date, which the search matches on. */
  date: string
  /** The kit's dateLabel(): '16 Sept 2026'. */
  dateLabel: string
  /** 1-based position in the full newest-first list: the kit's .articleIndex number. */
  index: number
  /** Only the 10 newest posts carry an image, as in the kit. */
  image?: JournalImage
}
