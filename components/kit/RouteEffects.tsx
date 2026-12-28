'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { initMotion, stopShow } from '@/lib/kit/engine/runtime';
import { currentNavHref } from './Header';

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
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [pathname]);

  return null;
}
