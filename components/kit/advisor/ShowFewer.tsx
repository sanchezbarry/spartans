'use client'

import type { MouseEvent } from 'react'

import { isQuiet } from '@/lib/kit/engine/runtime'

/**
 * "Show fewer testimonials" at the end of the expanded list (inside details.adv-more). The
 * <summary> above the list is the only other way to close it, and with every testimonial open it
 * can be tens of thousands of pixels up. This closes the <details>, scrolls its summary back into
 * view (instantly under reduced motion or "Pause motion") and moves focus to it, since this button
 * is hidden once the list closes.
 */
export default function ShowFewer() {
  function onClick(e: MouseEvent<HTMLButtonElement>) {
    const details = e.currentTarget.closest('details')
    const summary = details?.querySelector<HTMLElement>(':scope > summary')
    if (!details || !summary) return
    details.open = false
    summary.focus({ preventScroll: true })
    summary.scrollIntoView({ behavior: isQuiet() ? 'instant' : 'smooth', block: 'center' })
  }
  return (
    <button type="button" className="adv-less" onClick={onClick}>
      Show fewer testimonials
    </button>
  )
}
