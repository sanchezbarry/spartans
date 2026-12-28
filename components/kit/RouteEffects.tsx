'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { initMotion, stopShow } from '@/lib/kit/engine/runtime';
import { requestedHash } from '@/lib/kit/engine/dom';
import { currentNavHref } from './Header';

/** Where focus goes after a client navigation (kit app.js:258 focuses <main>).
    When the URL's hash names an element in <main>, that element gets focus,
    as a hard load of the same URL gives it, so the next Tab continues from
    the section the visitor asked for ("Full profile" → /advisor/<slug>#profile).
    The hash is the one the clicked link asked for (dom.js requestedHash,
    read without forgetting it: the page's engine reads it too), not a stale
    one the router carried into the URL. Anchors inside the home journey
    (the #goals tab rail) are journey stops, which the home engine places;
    focus stays on <main> there, as in the kit. */
function arrivalFocus(main: HTMLElement): HTMLElement {
  const hash: string = requestedHash({ keep: true });
  if (hash.length < 2) return main;
  let id: string;
  try {
    id = decodeURIComponent(hash.slice(1));
  } catch {
    return main;
  }
  const target = document.getElementById(id);
  if (!(target instanceof HTMLElement) || target === main || !main.contains(target) || target.closest('#journey')) return main;
  if (target.tabIndex < 0 && !target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  return target;
}

/** The kit's page-level behaviour from app.js that is not tied to one page.
    Renders nothing. */
export default function RouteEffects() {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    initMotion();

    // app.js:262
    const header = document.getElementById('header');
    const fill = () => header?.classList.toggle('filled', window.scrollY > 18);
    fill();
    window.addEventListener('scroll', fill, { passive: true });

    // app.js:261: the skip link focuses <main> without scrolling or adding #main to the URL.
    const skip = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest('a') : null;
      if (!link?.classList.contains('skip')) return;
      e.preventDefault();
      document.getElementById('main')?.focus({ preventScroll: true });
    };
    document.addEventListener('click', skip);

    return () => {
      window.removeEventListener('scroll', fill);
      document.removeEventListener('click', skip);
    };
  }, []);

  useEffect(() => {
    // app.js:225. Header already renders these values on the server. This pass
    // corrects pages whose static HTML was rendered for another path (the
    // shared 404 page), where hydration keeps the server's attribute values.
    const current = currentNavHref(pathname);
    for (const link of document.querySelectorAll('#nav a')) {
      link.setAttribute('aria-current', link.getAttribute('href') === current ? 'page' : 'false');
    }

    // app.js:224 and :258, on every pathname change after the first. Keyed on
    // the last pathname so Strict Mode's second effect run is a no-op.
    const previous = lastPath.current;
    lastPath.current = pathname;
    if (previous === null || previous === pathname) return;
    const drawer = document.getElementById('drawer');
    if (drawer instanceof HTMLDialogElement && drawer.open) drawer.close();
    stopShow();
    const main = document.getElementById('main');
    if (!main) return;
    const target = arrivalFocus(main);
    target.focus({ preventScroll: true });
    if (target !== main && document.activeElement !== target) main.focus({ preventScroll: true });
  }, [pathname]);

  return null;
}
