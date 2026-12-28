'use client'

import { useKitMount } from '@/lib/kit/useKitMount'

/**
 * Starts the team engine (roster scroll, the portrait's --shine, #shareBio) on the people()
 * markup rendered by AdvisorView. Re-mounts when the advisor changes. Renders nothing.
 */
export default function TeamEngine({ slug }: { slug: string }) {
  useKitMount(async (signal) => {
    const { mountTeam } = await import('@/lib/kit/engine/team')
    if (!signal.aborted) return mountTeam()
  }, [slug])
  return null
}
