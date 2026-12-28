import CopyLink from './CopyLink';

/** The platforms of the old ShareButtons (components/ShareButtons.tsx), with the same share URLs. */
const PLATFORMS: { label: string; href: (url: string, title: string) => string }[] = [
  { label: 'WhatsApp', href: (url, title) => `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}` },
  {
    label: 'Telegram',
    href: (url, title) => `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
  },
  { label: 'Facebook', href: (url) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
  { label: 'LinkedIn', href: (url) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
];

/**
 * Share this article, in the kit's language: plain text rows on thin rules (like the drawer's
 * links) with the kit's ↗ for links that leave the site. No brand icons.
 */
export default function ShareLinks({ title, url }: { title: string; url: string }) {
  return (
    <div className="jr-share">
      <span className="meta">Share this article</span>
      <ul>
        {PLATFORMS.map((p) => (
          <li key={p.label}>
            <a className="jr-shareRow" href={p.href(url, title)} target="_blank" rel="noopener noreferrer" aria-label={`Share on ${p.label}`}>
              {p.label}<span aria-hidden="true">↗</span>
            </a>
          </li>
        ))}
        <li><CopyLink url={url} /></li>
      </ul>
    </div>
  );
}
