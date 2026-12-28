import { createClient } from '@sanity/client'

export const sanityClient = createClient({
  projectId: 'wcccrefo',
  dataset: 'production',
  apiVersion: '2025-05-14',
  useCdn: false,
})

export interface SanityPost {
  _id: string
  title: string
  slug: string
  category: 'finance' | 'lifestyle' | 'current-affairs' | 'insurance'
  excerpt: string
  publishedAt: string
  coverImage?: {
    url: string
    alt: string
  }
  thumbnail?: {
    url: string
    alt?: string
  }
}

export interface SanityPostFull extends SanityPost {
  /** True only for the most recently published post (computed in GROQ, not stored). */
  featured: boolean
  body: PortableTextBlock[]
  seoTitle?: string
  seoDescription?: string
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type PortableTextBlock = any

// Newest first. `_createdAt` breaks ties so every query agrees on which post is "latest".
const POST_ORDER = 'order(publishedAt desc, _createdAt desc)'

// The first result is the latest post, which the articles page shows as the featured hero.
export const POSTS_QUERY = `
  *[_type == "post"] | ${POST_ORDER} {
    _id,
    title,
    "slug": slug.current,
    category,
    excerpt,
    publishedAt,
    coverImage {
      "url": asset->url,
      alt
    },
    thumbnail {
      "url": asset->url,
      alt
    }
  }
`

export const POST_BY_SLUG_QUERY = `
  *[_type == "post" && slug.current == $slug][0] {
    _id,
    title,
    "slug": slug.current,
    category,
    excerpt,
    publishedAt,
    "featured": _id == (*[_type == "post"] | ${POST_ORDER})[0]._id,
    coverImage {
      "url": asset->url,
      alt
    },
    body[] {
      ...,
      _type == "image" => {
        ...,
        "url": asset->url,
        alt,
        caption
      }
    },
    seoTitle,
    seoDescription
  }
`

export const ALL_SLUGS_QUERY = `
  *[_type == "post"] { "slug": slug.current }
`

// ── Events ────────────────────────────────────────────────────────────────────

export interface SanityEvent {
  _id: string
  title: string
  description: string
  date: string
  time: string
  location: string
  type?: string
  isFree: boolean
  registerUrl?: string
}

export const EVENTS_QUERY = `
  *[_type == "event"] | order(date asc) {
    _id,
    title,
    description,
    date,
    time,
    location,
    type,
    isFree,
    registerUrl
  }
`

// ── Partners ──────────────────────────────────────────────────────────────────

export interface SanityPartner {
  _id: string
  name: string
  offer: string
  logo?: { url: string; alt?: string }
  images?: { url: string; alt?: string }[]
  companyProfile?: string
  spartansMembersEnjoy?: string
  socialLinks?: { platform: string; url: string }[]
  termsAndConditions?: string
  order?: number
}

export const PARTNERS_QUERY = `
  *[_type == "partner"] | order(order asc) {
    _id,
    name,
    offer,
    logo { "url": asset->url, "alt": "" },
    images[] { "url": asset->url, "alt": "" },
    companyProfile,
    spartansMembersEnjoy,
    socialLinks[] { platform, url },
    termsAndConditions,
    order
  }
`

// ── Testimonials ──────────────────────────────────────────────────────────────

export interface SanityTestimonial {
  _id: string
  advisorSlug: string
  clientName: string
  clientTitle?: string
  heading?: string
  quote: string
  rating?: number
  photo?: { url: string }
  submittedAt: string
}

export const TESTIMONIALS_BY_ADVISOR_QUERY = `
  *[_type == "testimonial" && advisorSlug == $advisorSlug && approved == true]
  | order(submittedAt desc) {
    _id,
    advisorSlug,
    clientName,
    clientTitle,
    heading,
    quote,
    rating,
    photo { "url": asset->url },
    submittedAt
  }
`

// ══ Redesign (designer kit) ═══════════════════════════════════════════════════
// Queries for the kit pages. lib/kit/data.ts maps their results to the shapes in
// docs/redesign/ARCHITECTURE.md. Everything above this line is unchanged so the
// current pages keep working.

/** An image field with what is needed to build a sized, cropped CDN URL. */
export interface SanityImageWithMeta {
  url: string | null
  alt?: string | null
  caption?: string | null
  /** Original pixel size of the asset. */
  width?: number | null
  height?: number | null
  /** Crop and hotspot set in the Studio, as fractions of the original image. */
  crop?: { top: number; bottom: number; left: number; right: number } | null
  hotspot?: { x: number; y: number; width: number; height: number } | null
}

const IMAGE_FIELDS = `
    alt,
    crop,
    hotspot,
    "url": asset->url,
    "width": asset->metadata.dimensions.width,
    "height": asset->metadata.dimensions.height`

// ── Advisors ──────────────────────────────────────────────────────────────────

export interface SanityAdvisor {
  _id: string
  /** slug.current, e.g. 'assuredbydovanson' */
  slug: string
  name: string
  shortName?: string | null
  /** Job title (the kit's "role") */
  title: string
  /** The kit's "focus" */
  specialty?: string | null
  /** The kit's "title": the line under the name on the team page */
  headline?: string | null
  story?: string | null
  question?: string | null
  /** 0–360 */
  accentHue?: number | null
  order?: number | null
  photo?: SanityImageWithMeta | null
  bio?: string | null
  quote?: string | null
  credentials?: string[] | null
  email?: string | null
  phone?: string | null
  whatsapp?: string | null
  rating?: number | null
  clients?: number | null
}

const ADVISOR_FIELDS = `{
    _id,
    "slug": slug.current,
    name,
    shortName,
    title,
    specialty,
    headline,
    story,
    question,
    accentHue,
    order,
    photo {${IMAGE_FIELDS}
    },
    bio,
    quote,
    credentials,
    email,
    phone,
    whatsapp,
    rating,
    clients
  }`

/** Every advisor with a slug, in line-up order: Display Order, then name. */
export const ADVISORS_QUERY = `
  *[_type == "advisor" && defined(slug.current)] | order(order asc, name asc) ${ADVISOR_FIELDS}
`

/** One advisor by slug (e.g. 'assuredbydovanson'), or null. Param: $slug */
export const ADVISOR_BY_SLUG_QUERY = `
  *[_type == "advisor" && slug.current == $slug][0] ${ADVISOR_FIELDS}
`

export interface SanityAdvisorContact {
  name: string
  email?: string | null
}

/** Name and email only, for enquiries sent to an advisor. Param: $slug */
export const ADVISOR_CONTACT_BY_SLUG_QUERY = `
  *[_type == "advisor" && slug.current == $slug][0] { name, email }
`

// ── Partners with category ────────────────────────────────────────────────────

export type PartnerCategory = 'Health' | 'F&B' | 'Services'

export interface SanityPartnerWithCategory extends SanityPartner {
  category?: PartnerCategory | null
}

/** PARTNERS_QUERY plus `category`, ordered by Sort Order, then name. */
export const PARTNERS_WITH_CATEGORY_QUERY = `
  *[_type == "partner"] | order(order asc, name asc) {
    _id,
    name,
    offer,
    category,
    logo { "url": asset->url, "alt": "" },
    images[] { "url": asset->url, "alt": "" },
    companyProfile,
    spartansMembersEnjoy,
    socialLinks[] { platform, url },
    termsAndConditions,
    order
  }
`

// ── Events with kind and media ────────────────────────────────────────────────

export interface SanityEventExtended {
  _id: string
  title: string
  description?: string | null
  /** 'YYYY-MM-DD' */
  date: string
  time?: string | null
  location?: string | null
  /** Legacy event type used by the current site's cards */
  type?: string | null
  /** Families, Wellness, Celebrations, Talks, or a kind typed by an editor */
  kind?: string | null
  isFree?: boolean | null
  registerUrl?: string | null
  reelUrl?: string | null
  cover?: SanityImageWithMeta | null
  gallery?: (SanityImageWithMeta & { _key: string })[] | null
}

/** Every dated event, newest first. */
export const EVENTS_EXTENDED_QUERY = `
  *[_type == "event" && defined(date)] | order(date desc, _createdAt desc) {
    _id,
    title,
    description,
    date,
    time,
    location,
    type,
    kind,
    isFree,
    registerUrl,
    reelUrl,
    cover {${IMAGE_FIELDS}
    },
    "gallery": gallery[defined(asset)] {
    _key,
    caption,${IMAGE_FIELDS}
    }
  }
`
