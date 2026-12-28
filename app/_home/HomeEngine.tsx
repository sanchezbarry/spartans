'use client';

import { useRouter } from 'next/navigation';
import { useKitMount } from '@/lib/kit/useKitMount';
// Imported statically on purpose (engine reference §1 and §5.1): the mount then
// runs before the first paint after hydration or a client navigation, so
// "/#portal" shows stop 10 from its first frame instead of flashing stop 0
// while a lazy chunk loads.
import { mountHome } from '@/lib/kit/engine/home';

/**
 * Starts the home engines (journey, Play journey, tabs, goals, line-up rail)
 * on the markup the page rendered, and routes the planDetail "Talk it
 * through" link with the client router. Renders nothing.
 */
export default function HomeEngine() {
  const router = useRouter();
  useKitMount(() => mountHome({ navigate: (href) => router.push(href) }));
  return null;
}
