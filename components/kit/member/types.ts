import type { PartnerCategory } from '@/lib/sanity';

/** The kit's partner filter groups (app.js:196). Index 0 shows every partner. */
export const PARTNER_GROUPS = ['All', 'Health', 'F&B', 'Services'] as const;

export interface PartnerMedia {
  src: string;
  alt: string;
  /** Intrinsic size from the Sanity asset id, so the strip reserves its space. */
  width?: number;
  height?: number;
}

export interface PartnerLink {
  href: string;
  label: string;
  /** Accessible name, e.g. "Abundance on Instagram". */
  name: string;
  external: boolean;
}

/** One partner as the directory renders it. Built on the server (toPartnerView). */
export interface PartnerView {
  id: string;
  name: string;
  offer: string;
  category: PartnerCategory;
  profile?: string;
  /** "SPARTANS members enjoy": paragraphs, each a list of lines. */
  enjoy: string[][];
  /** Terms and conditions: paragraphs, each a list of lines. */
  terms: string[][];
  media: PartnerMedia[];
  links: PartnerLink[];
}
