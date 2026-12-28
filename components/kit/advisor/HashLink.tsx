'use client'

import type { MouseEvent, ReactNode } from 'react'

import { isQuiet } from '@/lib/kit/engine/runtime'

/**
 * A link to an anchor on the same page (e.g. "#profile").
 *
 * next/link is not used here: Next 16.2's router can build a same-page hash navigation from a
 * canonical URL it cached with an earlier hash, giving "/advisor/x#profile#profile" and no
 * scroll (see lib/kit/engine/runtime.js). A plain anchor would add a history entry without
 * Next's state, which Next ignores on Back. So this scrolls itself (instantly while motion is
 * paused), moves focus to the target and replaces the URL, like the home engine's journey links.
 */
export default function HashLink({
  href,
  className,
  children,
}: {
  href: `#${string}`
  className?: string
  children: ReactNode
}) {
  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const target = document.getElementById(href.slice(1))
    if (!target) return
    e.preventDefault()
    target.scrollIntoView({ behavior: isQuiet() ? 'instant' : 'smooth' })
    target.focus({ preventScroll: true })
    if (location.hash !== href) history.replaceState(null, '', location.pathname + location.search + href)
  }
  return (
    <a className={className} href={href} onClick={onClick}>
      {children}
    </a>
  )
}
