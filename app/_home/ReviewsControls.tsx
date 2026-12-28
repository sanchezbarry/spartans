'use client';

import { useEffect, useState } from 'react';
import { isQuiet } from '@/lib/kit/engine/runtime';

/**
 * Previous / next buttons for the client reviews rail (#rvRail), in the style
 * of the line-up's .teamTools buttons. Each press scrolls a page of reviews,
 * smoothly unless motion is paused (body.paused, or reduced motion through the
 * shared runtime). The buttons use aria-disabled rather than disabled at
 * either end, so keyboard focus stays on them.
 */
export default function ReviewsControls({ rail }: { rail: string }) {
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const el = document.getElementById(rail);
    if (!el) return;
    const sync = () => {
      setAtStart(el.scrollLeft <= 1);
      setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 1);
    };
    sync();
    el.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    return () => {
      el.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, [rail]);

  /** Scroll a page of reviews. Columns differ in width, so a page ends at a
      column: "more" brings the first column that is not fully visible to the
      start; "previous" goes back to the first column of the page before.
      The rail is positioned, so each column's offsetLeft is measured from the
      rail's padding edge, in scroll coordinates. */
  const turn = (direction: 1 | -1) => {
    const el = document.getElementById(rail);
    const items = el ? (Array.from(el.children) as HTMLElement[]) : [];
    if (!el || !items.length) return;
    const pad = items[0].offsetLeft;
    const view = el.scrollLeft;
    const width = el.clientWidth;
    let target: number;
    if (direction > 0) {
      const next = items.find((item) => item.offsetLeft + item.offsetWidth > view + width + 1);
      target = next ? next.offsetLeft - pad : el.scrollWidth;
      if (target <= view + 1) target = view + width - pad;
    } else {
      const back = view - width + pad;
      const first = items.find((item) => item.offsetLeft - pad >= back - 1);
      target = first ? first.offsetLeft - pad : 0;
      if (target >= view - 1) target = Math.max(0, view - width + pad);
    }
    el.scrollTo({ left: target, behavior: isQuiet() ? 'instant' : 'smooth' });
  };

  return (
    <div className="rv-buttons">
      <button type="button" aria-label="Previous reviews" aria-controls={rail} aria-disabled={atStart} onClick={() => { if (!atStart) turn(-1); }}>←</button>
      <button type="button" aria-label="More reviews" aria-controls={rail} aria-disabled={atEnd} onClick={() => { if (!atEnd) turn(1); }}>→</button>
    </div>
  );
}
