/**
 * Server-only helpers for the journal pages: dates, responsive Sanity images and catalogue rows.
 * Dates are formatted here, not in the browser, so the server and client render the same text.
 */
import 'server-only'

import { resizeImage, type KitPost } from '@/lib/kit/data'

import { categoryLabel, type JournalImage, type JournalRecord } from './shared'

// ── Dates ─────────────────────────────────────────────────────────────────────

const ZONE = 'Asia/Singapore'
/** Kit dateLabel() (app.js:28): '30 Oct 2026', '16 Sept 2026'. */
const LABEL = new Intl.DateTimeFormat('en-SG', { timeZone: ZONE, day: 'numeric', month: 'short', year: 'numeric' })
const PARTS = new Intl.DateTimeFormat('en-SG', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit' })

export interface PostDate {
  /** 'YYYY-MM-DD', the publication day in Singapore. */
  iso: string
  /** '30 Oct 2026' */
  label: string
}

export function postDate(publishedAt: string | null | undefined): PostDate {
  const date = new Date(publishedAt ?? '')
  if (Number.isNaN(date.getTime())) return { iso: '', label: '' }
  const parts = Object.fromEntries(PARTS.formatToParts(date).map((part) => [part.type, part.value]))
  return { iso: `${parts.year}-${parts.month}-${parts.day}`, label: LABEL.format(date) }
}

// ── Images ────────────────────────────────────────────────────────────────────

/** Original pixel size from a Sanity asset URL (…/<hash>-1080x11520.png), or null. */
export function assetSize(url: string): { width: number; height: number } | null {
  const match = /-(\d+)x(\d+)\.[a-z0-9]+(?:\?|$)/i.exec(url)
  return match ? { width: Number(match[1]), height: Number(match[2]) } : null
}

/**
 * A srcset of CDN renditions. Widths above the original are dropped (the CDN never upscales),
 * and the original width is offered instead, so each descriptor is the real rendition width.
 */
export function responsive(url: string, widths: number[], originalWidth?: number): JournalImage {
  const max = originalWidth ?? assetSize(url)?.width
  const fitting = max ? widths.filter((w) => w < max) : widths
  if (max && fitting.length < widths.length) fitting.push(max)
  const set = fitting.map((w) => `${resizeImage(url, { w })} ${w}w`)
  const middle = fitting[Math.min(fitting.length - 1, 1)]
  return { src: resizeImage(url, { w: middle }), srcSet: set.join(', ') }
}

/** Article list and related-read thumbnails: 100 px rows up to the 42% feature row at 2x. */
const LIST_WIDTHS = [200, 400, 800, 1200]

/** The listing image of a post: its thumbnail, else its cover (the Studio's documented fallback). */
export function listImage(post: KitPost): JournalImage | undefined {
  const url = post.thumbnail?.url || post.coverImage?.url
  return url ? responsive(url, LIST_WIDTHS) : undefined
}

/**
 * The Sanity image CDN caps every output dimension at 8192 px, so a 1080×17280 infographic can
 * only be delivered whole at 512 px wide. Tall images are therefore served as a stack of
 * full-width tiles cut with rect=, one per 1080×1920 slide. Each tile is a full-resolution,
 * lazily loaded WebP/AVIF of 50–150 KB instead of one PNG of up to 7.5 MB.
 *
 * Tiles meet at fractional device pixels, where a hairline of the background would show
 * through. So each tile after the first starts OVERLAP source rows early and is pulled up over
 * the tile above by the same amount (a margin in % of the width, which is what CSS resolves a
 * vertical margin percentage against), and the join falls on matching pixels.
 */
const SLIDE = 1920 / 1080
const OVERLAP = 6

export interface ImageTile extends JournalImage {
  width: number
  height: number
  /** Top margin that lays the repeated rows over the tile above ('-0.5556%'), or undefined. */
  marginTop?: string
}

export function imageTiles(url: string, widths: number[]): ImageTile[] | null {
  const size = assetSize(url)
  if (!size) return null
  const { width, height } = size
  const tile = Math.round(width * SLIDE)
  if (height <= tile * 2) return null
  const base = url.split('?')[0]
  const tops: number[] = []
  for (let y = 0; y < height; y += tile) tops.push(y)
  // Fold a sliver (under a quarter slide) into the tile above it.
  if (tops.length > 1 && height - tops[tops.length - 1] < tile / 4) tops.pop()
  const pull = `${((-100 * OVERLAP) / width).toFixed(4)}%`
  return tops.map((top, i) => {
    const from = i ? top - OVERLAP : top
    const h = (tops[i + 1] ?? height) - from
    const image = responsive(`${base}?rect=0,${from},${width},${h}`, widths, width)
    return { ...image, width, height: h, marginTop: i ? pull : undefined }
  })
}

// ── Catalogue ─────────────────────────────────────────────────────────────────

/** Kit catalogue(): only the newest articles carry an image; the rest show their number. */
const WITH_IMAGES = 10

/** Rows for the kit's catalogue(), newest first. */
export function toRecords(posts: KitPost[]): JournalRecord[] {
  return posts.map((post, i) => {
    const { iso, label } = postDate(post.publishedAt)
    return {
      slug: post.slug,
      title: post.title,
      category: categoryLabel(post.category),
      date: iso,
      dateLabel: label,
      index: i + 1,
      image: i < WITH_IMAGES ? listImage(post) : undefined,
    }
  })
}
