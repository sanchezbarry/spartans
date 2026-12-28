/**
 * Server-only data access for the kit pages (see docs/redesign/ARCHITECTURE.md, "Data contracts").
 *
 * Every fetcher is wrapped in React `cache()`, so calling it from generateMetadata and the page
 * in the same request runs the query once. Errors from Sanity are not swallowed: a failed build
 * or revalidation keeps the last good page instead of publishing an empty one. Empty results
 * are normal (e.g. no events yet) and come back as [] or null.
 */
import 'server-only'

import { cache } from 'react'

import {
  sanityClient,
  ADVISORS_QUERY,
  ADVISOR_BY_SLUG_QUERY,
  ADVISOR_CONTACT_BY_SLUG_QUERY,
  ALL_SLUGS_QUERY,
  EVENTS_EXTENDED_QUERY,
  PARTNERS_WITH_CATEGORY_QUERY,
  POSTS_QUERY,
  POST_BY_SLUG_QUERY,
  TESTIMONIALS_BY_ADVISOR_QUERY,
  type PartnerCategory,
  type SanityAdvisor,
  type SanityAdvisorContact,
  type SanityEventExtended,
  type SanityImageWithMeta,
  type SanityPartner,
  type SanityPartnerWithCategory,
  type SanityPost,
  type SanityPostFull,
  type SanityTestimonial,
} from '@/lib/sanity'

export type { PartnerCategory }

// ── Shapes ────────────────────────────────────────────────────────────────────

export interface KitImage {
  url: string
  alt: string
}

export interface KitAdvisor {
  slug: string        // live URL slug, e.g. 'assuredbydovanson'
  key: string         // kit short key, e.g. 'dovanson'
  name: string        // 'Lim Shearn Chong'
  shortName: string   // kit firstName(): 'Shearn', 'Sijun', 'Wei Hao', else first word of name
  role: string        // kit role = Sanity `title`
  focus: string       // kit focus = Sanity `specialty`
  headline: string    // kit `title`, e.g. 'The strength of the team'
  story: string       // kit `story` (short)
  question: string    // kit question for this advisor
  hue: number         // kit --hue for this advisor
  order: number       // roster order: dovanson, yvonne, shearn, chermayne, alicia, janet, glenn, lucas, matthias, ryan, stacey, sijun, venice, weihao, xxia
  photo: { url: string; alt: string }
  bio: string; quote?: string; credentials: string[]
  email?: string; phone?: string; whatsapp?: string
}

/** The existing post shape (POSTS_QUERY); image URLs are sized CDN URLs. Newest first. */
export type KitPost = SanityPost

/** The existing partner shape plus its filter category. Assignable to SanityPartner. */
export type KitPartner = SanityPartner & {
  category: PartnerCategory
  logo?: KitImage
  images: KitImage[]
  socialLinks: { platform: string; url: string }[]
}

export interface KitEvent {
  _id: string
  title: string
  description: string
  date: string            // 'YYYY-MM-DD'
  year: number            // from date, e.g. 2026: the year rail and #y2026 sections
  month: string           // from date, e.g. 'June': the kit's "June 2026 / Families" label
  time?: string
  location?: string
  type?: string           // legacy event type of the current site
  kind?: string           // 'Families' | 'Wellness' | 'Celebrations' | 'Talks' | a kind typed by an editor
  isFree: boolean
  registerUrl?: string
  reelUrl?: string
  cover?: KitImage
  gallery: (KitImage & { caption?: string })[]
}

export type KitTestimonial = SanityTestimonial

// ── Images ────────────────────────────────────────────────────────────────────

export interface ImageOptions {
  w?: number
  h?: number
  /** Sanity CDN fit mode. Default: 'crop' when both w and h are set, else 'max' (never upscales). */
  fit?: 'max' | 'crop' | 'clip' | 'min' | 'scale' | 'fill' | 'fillmax'
  q?: number
}

const CDN = 'https://cdn.sanity.io/'
const clamp01 = (n: number) => Math.min(1, Math.max(0, n))

function buildUrl(base: string, params: Map<string, string>): string {
  const query = [...params].map(([key, value]) => `${key}=${value}`).join('&')
  return query ? `${base}?${query}` : base
}

function sizeParams(params: Map<string, string>, options: ImageOptions) {
  if (options.w) params.set('w', String(Math.round(options.w)))
  if (options.h) params.set('h', String(Math.round(options.h)))
  params.set('fit', options.fit ?? (options.w && options.h ? 'crop' : 'max'))
  if (options.q) params.set('q', String(Math.round(options.q)))
  params.set('auto', 'format')
}

/**
 * A sized CDN URL for a projected Sanity image, honouring the Studio crop (rect=) and, when
 * cropping to a box, the hotspot (crop=focalpoint). Returns null when the image has no asset.
 */
export function sanityImageUrl(
  image: SanityImageWithMeta | null | undefined,
  options: ImageOptions = {},
): string | null {
  if (!image?.url) return null
  const params = new Map<string, string>()
  const { width, height, crop, hotspot } = image
  let rect = width && height ? { x: 0, y: 0, w: width, h: height } : null
  if (rect && crop && (crop.top || crop.bottom || crop.left || crop.right)) {
    const cropped = {
      x: Math.round(crop.left * rect.w),
      y: Math.round(crop.top * rect.h),
      w: Math.round((1 - crop.left - crop.right) * rect.w),
      h: Math.round((1 - crop.top - crop.bottom) * rect.h),
    }
    if (cropped.w > 0 && cropped.h > 0) {
      rect = cropped
      params.set('rect', `${cropped.x},${cropped.y},${cropped.w},${cropped.h}`)
    }
  }
  sizeParams(params, options)
  if (params.get('fit') === 'crop' && hotspot && rect && width && height) {
    params.set('crop', 'focalpoint')
    params.set('fp-x', clamp01((hotspot.x * width - rect.x) / rect.w).toFixed(3))
    params.set('fp-y', clamp01((hotspot.y * height - rect.y) / rect.h).toFixed(3))
  }
  return buildUrl(image.url.split('?')[0], params)
}

const KEPT_PARAMS = new Set(['rect', 'crop', 'fp-x', 'fp-y'])

/**
 * Re-size a Sanity CDN URL returned by these fetchers (e.g. a smaller roster thumbnail).
 * Keeps the Studio crop (rect=) and focal point; other URLs are returned unchanged.
 */
export function resizeImage(url: string, options: ImageOptions): string {
  if (!url.startsWith(CDN)) return url
  const [base, query = ''] = url.split('?')
  const params = new Map<string, string>()
  for (const pair of query.split('&').filter(Boolean)) {
    const [key, value = ''] = pair.split('=')
    if (KEPT_PARAMS.has(key)) params.set(key, value)
  }
  sizeParams(params, options)
  if (params.get('fit') !== 'crop') ['crop', 'fp-x', 'fp-y'].forEach((key) => params.delete(key))
  return buildUrl(base, params)
}

// ── Advisors ──────────────────────────────────────────────────────────────────

const SLUG_PREFIX = 'assuredby'
const DEFAULT_HUE = 210
// kit app.js:144 firstName(); used only when an advisor has no Short Name in Sanity.
const KIT_SHORT_NAMES: Record<string, string> = { shearn: 'Shearn', sijun: 'Sijun', weihao: 'Wei Hao' }
/** Advisor portraits are 2:3. 800 px wide covers the kit's largest use (the team page portrait). */
const ADVISOR_PHOTO: ImageOptions = { w: 800 }

const text = (value: string | null | undefined) => value?.trim() ?? ''
const optional = (value: string | null | undefined) => value?.trim() || undefined

function toKitAdvisor(doc: SanityAdvisor, fallbackOrder: number): KitAdvisor | null {
  const slug = text(doc.slug)
  const name = text(doc.name)
  const photoUrl = sanityImageUrl(doc.photo, ADVISOR_PHOTO)
  if (!slug || !name || !photoUrl) {
    // The Studio cannot publish an advisor like this; it can only come from an API write.
    console.warn(`[kit/data] Skipping advisor ${doc._id}: no ${!slug ? 'slug' : !name ? 'name' : 'photo'}.`)
    return null
  }
  const key = slug.startsWith(SLUG_PREFIX) ? slug.slice(SLUG_PREFIX.length) : slug
  return {
    slug,
    key,
    name,
    shortName: text(doc.shortName) || KIT_SHORT_NAMES[key] || name.split(' ')[0],
    role: text(doc.title),
    focus: text(doc.specialty),
    headline: text(doc.headline),
    story: text(doc.story),
    question: text(doc.question),
    hue: typeof doc.accentHue === 'number' ? doc.accentHue : DEFAULT_HUE,
    order: typeof doc.order === 'number' ? doc.order : fallbackOrder,
    photo: { url: photoUrl, alt: text(doc.photo?.alt) || name },
    bio: text(doc.bio),
    quote: optional(doc.quote),
    credentials: (doc.credentials ?? []).map((c) => c?.trim()).filter(Boolean),
    email: optional(doc.email),
    phone: optional(doc.phone),
    whatsapp: optional(doc.whatsapp),
  }
}

/** All advisors in roster order (Display Order, then name). [] when there are none. */
export const getAdvisors = cache(async (): Promise<KitAdvisor[]> => {
  const docs = await sanityClient.fetch<SanityAdvisor[] | null>(ADVISORS_QUERY)
  return (docs ?? [])
    .map((doc, index) => toKitAdvisor(doc, index + 1))
    .filter((advisor): advisor is KitAdvisor => advisor !== null)
})

/** One advisor by live slug, e.g. 'assuredbydovanson'. null when not found. */
export const getAdvisor = cache(async (slug: string): Promise<KitAdvisor | null> => {
  if (!slug) return null
  const doc = await sanityClient.fetch<SanityAdvisor | null>(ADVISOR_BY_SLUG_QUERY, { slug })
  return doc ? toKitAdvisor(doc, 0) : null
})

/** Name and email for enquiries (looked up server-side; never taken from the client). */
export const getAdvisorContact = cache(
  async (slug: string): Promise<{ name: string; email?: string } | null> => {
    if (!slug) return null
    const doc = await sanityClient.fetch<SanityAdvisorContact | null>(ADVISOR_CONTACT_BY_SLUG_QUERY, {
      slug,
    })
    const name = text(doc?.name)
    return name ? { name, email: optional(doc?.email) } : null
  },
)

// ── Posts ─────────────────────────────────────────────────────────────────────

/** POSTS_QUERY: newest first. The first post is the featured one. [] when there are none. */
export const getPosts = cache(async (): Promise<KitPost[]> => {
  const posts = await sanityClient.fetch<SanityPost[] | null>(POSTS_QUERY)
  return (posts ?? []).map((post) => ({
    ...post,
    coverImage: post.coverImage?.url
      ? { url: resizeImage(post.coverImage.url, { w: 1600 }), alt: post.coverImage.alt ?? '' }
      : undefined,
    thumbnail: post.thumbnail?.url
      ? { url: resizeImage(post.thumbnail.url, { w: 900 }), alt: post.thumbnail.alt ?? undefined }
      : undefined,
  }))
})

/** One full post (POST_BY_SLUG_QUERY), or null. Body images keep their original URLs. */
export const getPost = cache(async (slug: string): Promise<SanityPostFull | null> => {
  if (!slug) return null
  const post = await sanityClient.fetch<SanityPostFull | null>(POST_BY_SLUG_QUERY, { slug })
  if (!post) return null
  return {
    ...post,
    coverImage: post.coverImage?.url
      ? { url: resizeImage(post.coverImage.url, { w: 2000 }), alt: post.coverImage.alt ?? '' }
      : undefined,
  }
})

/** Every post slug, e.g. for generateStaticParams. */
export const getPostSlugs = cache(async (): Promise<string[]> => {
  const rows = await sanityClient.fetch<{ slug: string | null }[] | null>(ALL_SLUGS_QUERY)
  return (rows ?? []).map((row) => row.slug).filter((slug): slug is string => Boolean(slug))
})

// ── Partners ──────────────────────────────────────────────────────────────────

const PARTNER_CATEGORIES: readonly PartnerCategory[] = ['Health', 'F&B', 'Services']

export function isPartnerCategory(value: unknown): value is PartnerCategory {
  return PARTNER_CATEGORIES.includes(value as PartnerCategory)
}

/** Partners in Sort Order, each with its category. [] when there are none. */
export const getPartners = cache(async (): Promise<KitPartner[]> => {
  const docs = await sanityClient.fetch<SanityPartnerWithCategory[] | null>(PARTNERS_WITH_CATEGORY_QUERY)
  return (docs ?? []).map((partner) => {
    let category: PartnerCategory = 'Services'
    if (isPartnerCategory(partner.category)) category = partner.category
    else console.warn(`[kit/data] Partner ${partner._id} has no category; showing it under Services.`)
    const name = text(partner.name)
    return {
      _id: partner._id,
      name,
      offer: text(partner.offer),
      category,
      logo: partner.logo?.url
        ? { url: resizeImage(partner.logo.url, { w: 600 }), alt: name }
        : undefined,
      images: (partner.images ?? [])
        .filter((image) => image?.url)
        .map((image, index) => ({
          url: resizeImage(image.url, { w: 1600 }),
          alt: `${name} photo ${index + 1}`,
        })),
      companyProfile: optional(partner.companyProfile),
      spartansMembersEnjoy: optional(partner.spartansMembersEnjoy),
      socialLinks: (partner.socialLinks ?? []).filter((link) => link?.platform && link?.url),
      termsAndConditions: optional(partner.termsAndConditions),
      order: typeof partner.order === 'number' ? partner.order : undefined,
    }
  })
})

// ── Events ────────────────────────────────────────────────────────────────────

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const EVENT_IMAGE: ImageOptions = { w: 1600 }

/** Dated events, newest first. [] when there are none (the events page shows its empty state). */
export const getEvents = cache(async (): Promise<KitEvent[]> => {
  const docs = await sanityClient.fetch<SanityEventExtended[] | null>(EVENTS_EXTENDED_QUERY)
  const events: KitEvent[] = []
  for (const doc of docs ?? []) {
    const match = /^(\d{4})-(\d{2})-\d{2}$/.exec(doc.date ?? '')
    if (!match) continue
    const title = text(doc.title)
    const coverUrl = sanityImageUrl(doc.cover, EVENT_IMAGE)
    events.push({
      _id: doc._id,
      title,
      description: text(doc.description),
      date: doc.date,
      year: Number(match[1]),
      month: MONTHS[Number(match[2]) - 1] ?? '',
      time: optional(doc.time),
      location: optional(doc.location),
      type: optional(doc.type),
      kind: optional(doc.kind),
      isFree: doc.isFree ?? true,
      registerUrl: optional(doc.registerUrl),
      reelUrl: optional(doc.reelUrl),
      cover: coverUrl ? { url: coverUrl, alt: text(doc.cover?.alt) || title } : undefined,
      gallery: (doc.gallery ?? []).flatMap((image, index) => {
        const url = sanityImageUrl(image, EVENT_IMAGE)
        if (!url) return []
        // Same fallback alt as the kit's gallery: "<event> photo <n>".
        return [{ url, alt: text(image.alt) || `${title} photo ${index + 1}`, caption: optional(image.caption) }]
      }),
    })
  }
  return events
})

// ── Testimonials ──────────────────────────────────────────────────────────────

/**
 * Approved testimonials for one advisor, newest first. The query only ever returns documents
 * with approved == true; unapproved submissions must never render.
 */
export const getApprovedTestimonials = cache(async (advisorSlug: string): Promise<KitTestimonial[]> => {
  if (!advisorSlug) return []
  const docs = await sanityClient.fetch<SanityTestimonial[] | null>(TESTIMONIALS_BY_ADVISOR_QUERY, {
    advisorSlug,
  })
  return (docs ?? []).map((testimonial) => ({
    ...testimonial,
    photo: testimonial.photo?.url
      ? { url: resizeImage(testimonial.photo.url, { w: 160, h: 160, fit: 'crop' }) }
      : undefined,
  }))
})
