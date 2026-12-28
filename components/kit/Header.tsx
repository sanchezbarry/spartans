'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { MouseEvent } from 'react';
import { stopShow } from '@/lib/kit/engine/runtime';

/** The kit's #nav links (index.html:10). The drawer's #mobileNav repeats them. */
export const NAV_LINKS = [
  { href: '/about', label: 'Our Story' },
  { href: '/team', label: 'Our team' },
  { href: '/articles', label: 'Articles' },
  { href: '/events', label: 'Events for HR' },
  { href: '/careers', label: 'Careers' },
  { href: '/ispartans', label: 'iSPARTANS' },
] as const;

/** The nav href that counts as current for a pathname (kit app.js:225, where
    #event-enquiry marks "Events for HR"). Profiles mark "Our team";
    article pages mark "Articles". */
export function currentNavHref(pathname: string): string {
  if (pathname === '/events/enquiry' || pathname.startsWith('/events/enquiry/')) return '/events';
  if (pathname.startsWith('/advisor/')) return '/team';
  if (pathname.startsWith('/articles/')) return '/articles';
  return pathname;
}

/** Kit app.js:209: stop autoplay, open the drawer, sync aria-expanded. */
function openDrawer(e: MouseEvent<HTMLButtonElement>) {
  stopShow();
  const drawer = document.getElementById('drawer');
  if (!(drawer instanceof HTMLDialogElement)) return;
  if (!drawer.open) drawer.showModal();
  e.currentTarget.setAttribute('aria-expanded', 'true');
}

/** Kit index.html:9-11. aria-current is rendered on the server ("page" or
    "false", as app.js:225 sets it), so the current link is gold before
    hydration; RouteEffects re-applies it after hydration. RouteEffects
    toggles .filled; the home engine toggles .overcopy. */
export default function Header() {
  const current = currentNavHref(usePathname());
  return (
    <header id="header">
      <Link className="brand" href="/" aria-label="SPARTANS Advisors home"><span className="mark" aria-hidden="true"></span><span>SPARTANS<small>ADVISORS</small></span></Link>
      <nav id="nav" aria-label="Main">
        {NAV_LINKS.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={href === current ? 'page' : 'false'}>{label}</Link>
        ))}
      </nav>
      <div className="tools"><Link href="/coffee" className="book">Book a coffee</Link><button id="more" aria-controls="drawer" aria-expanded="false" aria-label="More links and sign-in" onClick={openDrawer}><i></i><i></i><i></i></button></div>
    </header>
  );
}
