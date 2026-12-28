'use client';

import { useKitMount } from '@/lib/kit/useKitMount';

/** Starts SPARTY (the careers band's WebGL character) on the markup the page
    rendered. Renders nothing. */
export default function CareersEngine() {
  useKitMount(async (signal) => {
    const { mountCareers } = await import('@/lib/kit/engine/careers');
    if (!signal.aborted) return mountCareers();
  });
  return null;
}
