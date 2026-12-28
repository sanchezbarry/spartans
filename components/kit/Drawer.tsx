'use client';

import Link from 'next/link';
import type { MouseEvent } from 'react';
import { NAV_LINKS } from './Header';
import MotionToggle from './MotionToggle';

/** Kit app.js:211: a link, the close button or the backdrop closes the drawer.
    A click on the dialog's own padding also targets the dialog, as in the kit. */
function onDrawerClick(e: MouseEvent<HTMLDialogElement>) {
  const drawer = e.currentTarget;
  const target = e.target;
  if (target === drawer || (target instanceof Element && target.closest('a,.close'))) drawer.close();
}

/** Kit app.js:210. */
function onDrawerClose() {
  document.getElementById('more')?.setAttribute('aria-expanded', 'false');
}

/** Kit index.html:12-15. #mobileNav repeats the #nav links. The kit fills it
    with an innerHTML copy taken before any aria-current is set, so these links
    carry no aria-current. Header's #more button opens the drawer; RouteEffects
    closes it on navigation. */
export default function Drawer() {
  return (
    <dialog id="drawer" aria-label="Portals and navigation" onClick={onDrawerClick} onClose={onDrawerClose}>
      <div className="between"><span className="kicker">SPARTANS Advisors</span><button className="close" aria-label="Close menu">×</button></div>
      <nav id="mobileNav" aria-label="Pages">
        {NAV_LINKS.map(({ href, label }) => (
          <Link key={href} href={href}>{label}</Link>
        ))}
      </nav>
      <div className="links">
        <Link href="/#portal">Meet SPARTIA</Link><a target="_blank" rel="noopener" href="https://portal.spartansadvisors.com/">Client sign-in</a><Link href="/partners">iSPARTANS partners</Link><Link href="/community">Telegram community</Link>
      </div>
      <div className="kicker">For advisors</div>
      <div className="links"><a target="_blank" rel="noopener" href="https://spartanscommandcentre.spartansadvisors.com/">Command Centre</a><a target="_blank" rel="noopener" href="https://spartansactivitycentre.spartansadvisors.com/login">Activity Centre</a><a target="_blank" rel="noopener" href="https://office.spartansadvisors.com/">SPARTANS Office</a><a target="_blank" rel="noopener" href="https://planningcodex.spartansadvisors.com/">Planning Codex</a></div>
      <MotionToggle />
    </dialog>
  );
}
