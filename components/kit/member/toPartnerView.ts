import 'server-only';

import { resizeImage, type KitPartner } from '@/lib/kit/data';
import type { PartnerLink, PartnerMedia, PartnerView } from './types';

/** The media strip shows images 220 px tall (240 px on wide screens); 2x for dense screens. */
const STRIP_HEIGHT = 480;

const PLATFORM_LABELS: Record<string, string> = {
  website: 'Website',
  facebook: 'Facebook',
  instagram: 'Instagram',
  whatsapp: 'WhatsApp',
  youtube: 'YouTube',
  tiktok: 'TikTok',
};

/** Sanity asset URLs end in "<id>-<width>x<height>.<ext>". */
function assetSize(url: string): { width?: number; height?: number } {
  const match = /-(\d+)x(\d+)\.[a-z]+(?:\?|$)/i.exec(url);
  return match ? { width: Number(match[1]), height: Number(match[2]) } : {};
}

function media(image: { url: string; alt: string }): PartnerMedia {
  return { src: resizeImage(image.url, { h: STRIP_HEIGHT }), alt: image.alt, ...assetSize(image.url) };
}

/** Editor text as paragraphs (split on blank lines), each a list of its lines. */
function paragraphs(value: string | undefined): string[][] {
  if (!value) return [];
  return value
    .split(/\n\s*\n/)
    .map((block) => block.split('\n').map((line) => line.trim()).filter(Boolean))
    .filter((lines) => lines.length > 0);
}

/** Only web, mail and phone links: an editor-typed URL never becomes a script link. */
function link(platform: string, url: string, partner: string): PartnerLink | null {
  const href = url.trim();
  const external = /^https?:\/\//i.test(href);
  if (!external && !/^(mailto|tel):/i.test(href)) return null;
  const label = PLATFORM_LABELS[platform] ?? platform.charAt(0).toUpperCase() + platform.slice(1);
  const name = platform === 'website' ? `${partner} website` : `${partner} on ${label}`;
  return { href, label, name, external };
}

export function toPartnerView(partner: KitPartner): PartnerView {
  return {
    id: partner._id,
    name: partner.name,
    offer: partner.offer,
    category: partner.category,
    profile: partner.companyProfile,
    enjoy: paragraphs(partner.spartansMembersEnjoy),
    terms: paragraphs(partner.termsAndConditions),
    media: [...(partner.logo ? [partner.logo] : []), ...partner.images].map(media),
    links: partner.socialLinks
      .map(({ platform, url }) => link(platform, url, partner.name))
      .filter((l): l is PartnerLink => l !== null),
  };
}
