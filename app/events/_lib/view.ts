/**
 * Pure helpers for the events page: no DOM, no Sanity. Safe in server and client components.
 *
 * The page turns each KitEvent (lib/kit/data.ts) into the shapes below, so the client story
 * dialog receives only what it renders.
 */

/** The SPARTANS Instagram (kit app.js:3 `insta`). */
export const INSTAGRAM = 'https://www.instagram.com/spartansadvisors/';

/** One photo of an event: its cover first, then its gallery (kit fieldMedia() `pics`). */
export interface EventPhoto {
  /** Full size (w=1600), for the story dialog. */
  url: string;
  /** Smaller copy for the .album button in the list. */
  thumb: string;
  alt: string;
  caption?: string;
}

/** A past event as the .gig article and the #film story dialog render it. */
export interface PastEvent {
  id: string;
  title: string;
  description: string;
  year: number;
  /** Full month name, e.g. 'June' (kit "June 2026 / Families"). */
  month: string;
  /** The editor's kind as typed, e.g. 'Families'. Shown in the kicker. */
  kind?: string;
  /** The kind reduced to letters, for the article's class (the kit styles .Families and .Celebrations). */
  kindClass?: string;
  photos: EventPhoto[];
  reelUrl?: string;
}

/** Event types of the current site's cards (studio eventType.ts EVENT_TYPES). */
export const EVENT_TYPE_LABELS: Record<string, string> = {
  'coffee-session': 'Coffee Session',
  workshop: 'Workshop',
  webinar: 'Webinar',
  talk: 'Talk',
  seminar: 'Seminar',
  networking: 'Networking',
};

/** Today's date in Singapore as 'YYYY-MM-DD', comparable with event dates. */
export function singaporeToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Singapore',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/** Letters only, so an editor's free-text kind is a safe class name ('Family Day' -> 'FamilyDay'). */
export function kindClass(kind: string | undefined): string | undefined {
  const cleaned = kind?.replace(/[^A-Za-z]/g, '');
  return cleaned || undefined;
}

/** Cover first, then the gallery, without repeating the same image. */
export function eventPhotos(
  cover: EventPhoto | undefined,
  gallery: EventPhoto[],
): EventPhoto[] {
  const photos: EventPhoto[] = [];
  const seen = new Set<string>();
  for (const photo of cover ? [cover, ...gallery] : gallery) {
    const key = photo.url.split('?')[0];
    if (seen.has(key)) continue;
    seen.add(key);
    photos.push(photo);
  }
  return photos;
}

/** 'YYYY-MM-DD' parts read without time zones, e.g. { day: 17, weekday: 'Saturday' }. */
export function dateParts(date: string): { day: number; weekday: string } {
  const [y, m, d] = date.split('-').map(Number);
  const weekday = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-SG', {
    weekday: 'long',
    timeZone: 'UTC',
  });
  return { day: d, weekday };
}
