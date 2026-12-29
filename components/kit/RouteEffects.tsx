'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { initMotion, peekLinkClick, stopShow, takeLinkClick, takeTraversal } from '@/lib/kit/engine/runtime';
import { requestedHash } from '@/lib/kit/engine/dom';
import { currentNavHref } from './Header';

/** The element the arrival's hash names, when focus should go there rather
    than to <main> (kit app.js:258 focuses <main>): an element inside <main>,
    as a hard load of the same URL would focus it, so the next Tab continues
    from the section the visitor asked for ("Full profile" →
    /advisor/<slug>#profile). The hash is the one the clicked link asked for
    (dom.js requestedHash, read without forgetting it: the page's engine reads
    it too), not a stale one the router carried into the URL. Anchors inside
    the home journey (the #goals tab rail) are journey stops, which the home
    engine places; focus stays on <main> there, as in the kit. */
function hashTarget(main: HTMLElement): HTMLElement | null {
  const hash: string = requestedHash({ keep: true });
  if (hash.length < 2) return null;
  let id: string;
  try {
    id = decodeURIComponent(hash.slice(1));
  } catch {
    return null;
  }
  const target = document.getElementById(id);
  if (!(target instanceof HTMLElement) || target === main || !main.contains(target) || target.closest('#journey')) return null;
  return target;
}

/** Focus `target` without scrolling (tabindex=-1 when it is not focusable);
    <main> when it does not take focus. */
function focusTarget(target: HTMLElement, main: HTMLElement) {
  if (target.tabIndex < 0 && !target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  if (document.activeElement !== target) main.focus({ preventScroll: true });
}

/** Whether any of `el` shows in the viewport, below the fixed header. */
function inView(el: HTMLElement): boolean {
  const r = el.getBoundingClientRect();
  const top = Math.max(0, document.getElementById('header')?.getBoundingClientRect().bottom ?? 0);
  return r.bottom > top && r.top < window.innerHeight;
}

/** Pages whose content depends on the query (app/events/enquiry reads
    searchParams.format): there a link without a query is another page. */
const QUERY_PAGES = new Set(['/events/enquiry']);

/** Kit app.js:262 and :243: a link to the page you are on re-renders it,
    which scrolls to the top instantly (whatever the motion setting) and
    focuses <main>. Next's Link to the current URL does nothing, so this
    handles the click: an unmodified, same-origin link whose path is this
    page's and whose href has no hash. A link with a query must also match
    this page's query; a link without one names this page whatever query the
    address carries (a campaign or social tag such as ?fbclid= or
    ?utm_source=), except on the pages listed in QUERY_PAGES. Links with a
    hash (the skip link, "#profile", "#life") keep their own behaviour, and
    "/" is the home engine's (its journey links). No history entry is added;
    a hash or query left in the URL is dropped with history.replaceState,
    which Next's patch keeps in step with its router state. While a link
    navigation to another page is still loading, next/link keeps the click,
    so that its navigation here cancels the pending one, as it did before
    this handler. */
function onSamePageLink(e: MouseEvent) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const link = e.target instanceof Element ? e.target.closest('a[href]') : null;
  if (!(link instanceof HTMLAnchorElement) || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
  if ((link.getAttribute('href') ?? '').includes('#')) return;
  const url = new URL(link.href, location.href);
  const sameQuery = url.search === location.search || (url.search === '' && !QUERY_PAGES.has(url.pathname));
  if (url.origin !== location.origin || url.pathname !== location.pathname || !sameQuery || url.pathname === '/') return;
  // The last link click went to another page and that navigation has not
  // landed yet (its record does not match this URL): leave the click to
  // next/link, whose navigation to this page cancels the pending one. Only
  // the scroll and focus below are added. watchLinks then records this
  // same-page click, which ends the pending record.
  const pending = peekLinkClick();
  const superseding = pending !== null && (pending.pathname !== location.pathname || pending.search !== location.search);
  if (!superseding) {
    e.preventDefault(); // next/link skips its navigation when the click is default-prevented
    takeLinkClick(); // a link to this page starts no arrival (runtime.js watchLinks skips prevented clicks)
    if (location.hash || location.search !== url.search) history.replaceState(null, '', url.pathname + url.search);
  }
  // The drawer's links: close it first, as its own click handler would
  // (Drawer.tsx, kit app.js:211), so that the focus it hands back to #more
  // on closing does not replace <main>'s.
  const drawer = document.getElementById('drawer');
  if (drawer instanceof HTMLDialogElement && drawer.open) drawer.close();
  window.scrollTo({ top: 0, behavior: 'instant' });
  document.getElementById('main')?.focus({ preventScroll: true });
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

    // Window capture: before next/link's handler and runtime.js watchLinks.
    window.addEventListener('click', onSamePageLink, true);

    return () => {
      window.removeEventListener('scroll', fill);
      document.removeEventListener('click', skip);
      window.removeEventListener('click', onSamePageLink, true);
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
    const traversal = takeTraversal();
    const previous = lastPath.current;
    lastPath.current = pathname;
    if (previous === null || previous === pathname) return;
    const drawer = document.getElementById('drawer');
    if (drawer instanceof HTMLDialogElement && drawer.open) drawer.close();
    stopShow();
    const main = document.getElementById('main');
    if (!main) return;
    const target = hashTarget(main);
    if (target && !traversal) {
      // A link or a push asked for this element, and the router has scrolled
      // it into view.
      focusTarget(target, main);
      return;
    }
    main.focus({ preventScroll: true });
    if (!target) return;
    // Back or forward: the browser puts back the scroll the visitor left this
    // entry at once the popstate listeners have run (this effect runs inside
    // the router's). Focus the hash's element only if it is then on screen,
    // so that focus and viewport agree and the next Tab does not jump.
    // Chrome's own fragment step can also blur <main> on a same-document
    // traversal when the element is not focusable, leaving focus on <body>:
    // then focus the element if it is on screen, otherwise <main> again.
    const frame = requestAnimationFrame(() => {
      const active = document.activeElement;
      if (active !== main && active !== document.body && active !== null) return; // the visitor moved focus
      if (target.isConnected && inView(target)) focusTarget(target, main);
      else if (active !== main) main.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return null;
}
