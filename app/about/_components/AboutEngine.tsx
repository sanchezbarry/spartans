'use client';

import { useKitMount } from '@/lib/kit/useKitMount';

/** Starts the Our Story engines (the five-chapter story screen, the values
    orbit and #ourStandard) on the markup the page rendered. Renders nothing. */
export default function AboutEngine() {
  useKitMount(async (signal) => {
    const { mountAbout } = await import('@/lib/kit/engine/about');
    if (!signal.aborted) return mountAbout();
  });
  return null;
}
