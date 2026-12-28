'use client';

import type { MouseEvent, ReactNode } from 'react';
import { isQuiet } from '@/lib/kit/engine/runtime';

interface ExploreLinkProps {
  /** id of the in-page section to scroll to. */
  target: string;
  children: ReactNode;
}

/**
 * The kit's "Explore careers" link (app.js:193 linked out to the old /career/
 * page). Here it scrolls to the first careers section below the band: smooth,
 * or instant while motion is paused or reduced (runtime isQuiet()), like the
 * kit's #seeEvents and #ourStandard. Focus moves to the section so keyboard
 * users continue from there. The URL is left alone on purpose: a hash on
 * /careers would be carried into later client navigations to /careers by the
 * Next router's cached URL (see lib/kit/engine/runtime.js). Without
 * JavaScript, or with a modifier key, it is a plain in-page anchor.
 */
export default function ExploreLink({ target, children }: ExploreLinkProps) {
  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const section = document.getElementById(target);
    if (!section) return;
    e.preventDefault();
    section.scrollIntoView({ behavior: isQuiet() ? 'instant' : 'smooth', block: 'start' });
    section.focus({ preventScroll: true });
  }
  return (
    <a className="under" href={`#${target}`} onClick={onClick}>{children}</a>
  );
}
