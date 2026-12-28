'use client';

import { useEffect, useId, useRef, useState } from 'react';

/** One ResizeObserver for every review quote on the rail. */
let observer: ResizeObserver | null = null;
const onResize = new WeakMap<Element, () => void>();

function observe(el: Element, callback: () => void) {
  observer ??= new ResizeObserver((entries) => {
    for (const entry of entries) onResize.get(entry.target)?.();
  });
  onResize.set(el, callback);
  observer.observe(el);
  return () => {
    observer?.unobserve(el);
    onResize.delete(el);
  };
}

/** How many lines of the quote its line clamp hides. */
function hiddenLines(quote: HTMLElement) {
  return (quote.scrollHeight - quote.clientHeight) / parseFloat(getComputedStyle(quote).lineHeight);
}

/**
 * How a quote sits in its line clamp:
 * - 'fits': the clamp hides nothing. Less than half a line does not count, because the quote mark
 *   (::before) overhangs its own box by a few pixels on short quotes.
 * - 'plus': the clamp would hide a single line, so the quote gets one more line (.rv-plus) instead
 *   of a toggle, which would take more room than the line it reveals.
 * - 'cut': the clamp hides more than that, so the quote gets the toggle.
 */
type Fit = 'fits' | 'plus' | 'cut';

/**
 * A client review's quote. home.css clamps long quotes to a number of lines that depends on the
 * width, so the rail is not as tall as its longest review; a quote the clamp actually cuts gets a
 * "Read more" / "Show less" toggle. The full text is always in the DOM, so screen readers and
 * search read all of it.
 */
export default function ReviewQuote({ text }: { text: string }) {
  const id = useId();
  const quote = useRef<HTMLQuoteElement>(null);
  const [fit, setFit] = useState<Fit>('fits');
  const [open, setOpen] = useState(false);

  // Measured whenever the quote's box changes: resizing and rotation change its width, and every
  // change of line count at a breakpoint changes the height of a quote the clamp cuts at either
  // count. The class on the quote, not React state, says which clamp the measurement is under.
  // While it is open there is no clamp to measure, so the toggle stays until it is closed.
  useEffect(() => {
    const el = quote.current;
    if (!el || open) return;
    let plusFailedAt = -1; // a width at which the extra line was not enough
    return observe(el, () => {
      const hidden = hiddenLines(el);
      if (el.classList.contains('rv-plus')) {
        if (hidden < 0.5) return;
        plusFailedAt = el.clientWidth;
        setFit('cut');
      } else if (hidden < 0.5) setFit('fits');
      else setFit(hidden < 1.5 && el.clientWidth !== plusFailedAt ? 'plus' : 'cut');
    });
  }, [open]);

  return (
    <>
      <blockquote id={id} ref={quote} className={open ? 'rv-open' : fit === 'plus' ? 'rv-plus' : undefined}>
        {text}
      </blockquote>
      {fit === 'cut' || open ? (
        <button type="button" className="under rv-more" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          {open ? 'Show less' : 'Read more'}
        </button>
      ) : null}
    </>
  );
}
