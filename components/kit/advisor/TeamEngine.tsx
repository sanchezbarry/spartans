'use client'

import { useKitMount } from '@/lib/kit/useKitMount'

/**
 * Starts the team engine (roster scroll, the portrait's --shine, #shareBio) on the people()
 * markup rendered by AdvisorView. Re-mounts when the advisor changes. Renders nothing.
 *
 * It also corrects the address bar first. The team engine never reads the hash, but /team's
 * "Full profile" link (/advisor/<slug>#profile) is a client navigation with a hash, and Next
 * 16.2 reuses that cached URL, hash included, for later links to the same advisor (see
 * lib/kit/engine/runtime.js). Like the home and events engines, this reads the hash the
 * clicked link asked for (requestedHash) and replaces the URL when it differs.
 */
export default function TeamEngine({ slug }: { slug: string }) {
  useKitMount(async (signal) => {
    const [{ mountTeam }, { requestedHash }] = await Promise.all([
      import('@/lib/kit/engine/team'),
      import('@/lib/kit/engine/dom'),
    ])
    if (signal.aborted) return
    const hash: string = requestedHash()
    if (hash !== location.hash) {
      history.replaceState(null, '', location.pathname + location.search + hash)
      // Next scrolled for the hash the link asked for; a doubled hash ("#profile#profile",
      // e.g. a pasted URL) matched no element, so scroll to the one it names.
      if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
    }
    return mountTeam()
  }, [slug])
  return null
}
