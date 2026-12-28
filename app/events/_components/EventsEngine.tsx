'use client';

import { useKitMount } from '@/lib/kit/useKitMount';

/** Starts the events engine (kit eventHub() + navYears()) on the markup the page rendered:
    the #event-glow city canvas, the #years rail scroll-spy, #seeEvents and #y<year> hashes.
    Renders nothing. */
export default function EventsEngine() {
  useKitMount(async (signal) => {
    const { mountEvents } = await import('@/lib/kit/engine/events');
    if (!signal.aborted) return mountEvents();
  });
  return null;
}
