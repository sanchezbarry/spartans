'use client';

import { useKitMount } from '@/lib/kit/useKitMount';

/**
 * Starts the iSPARTANS pass behaviours (kit app.js:240 and :255) on the markup
 * the page rendered: the pointer tilt on .passStage and the #passFlip button.
 * Renders nothing.
 */
export default function MembershipEngine() {
  useKitMount(async (signal) => {
    const { mountMembership } = await import('@/lib/kit/engine/membership');
    if (!signal.aborted) return mountMembership();
  });
  return null;
}
