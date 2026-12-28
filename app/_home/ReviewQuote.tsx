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

/** Whether the line clamp hides part of the quote. The quote mark (::before) overhangs its own
    box by a few pixels on short quotes, so less than half a line hidden does not count. */
function clipped(quote: HTMLElement) {
  return quote.scrollHeight - quote.clientHeight > parseFloat(getComputedStyle(quote).lineHeight) / 2;
}

/**
 * A client review's quote. On phones home.css clamps it to a few lines so the rail is not as tall
 * as its longest review; a quote the clamp actually cuts gets a "Read more" / "Show less" toggle.
 * The full text is always in the DOM, so screen readers and search read all of it.
 */
export default function ReviewQuote({ text }: { text: string }) {
  const id = useId();
  const quote = useRef<HTMLQuoteElement>(null);
  const [cut, setCut] = useState(false);
  const [open, setOpen] = useState(false);

  // Measured whenever the quote's box changes (rotation, resizing past the phone breakpoint).
  // While it is open there is no clamp to measure, so the toggle stays until it is closed.
  useEffect(() => {
    const el = quote.current;
    if (!el || open) return;
    return observe(el, () => setCut(clipped(el)));
  }, [open]);

  return (
    <>
      <blockquote id={id} ref={quote} className={open ? 'rv-open' : undefined}>
        {text}
      </blockquote>
      {cut || open ? (
        <button type="button" className="under rv-more" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          {open ? 'Show less' : 'Read more'}
        </button>
      ) : null}
    </>
  );
}
