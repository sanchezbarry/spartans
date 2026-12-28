'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { initMotion, isQuiet, setQuiet, subscribe } from '@/lib/kit/engine/runtime';

/** The server render and hydration assume motion is on, as the kit's markup does. */
const motionOnServer = () => false;

/** Every kit "Pause motion" button (<button class="motion">). The label follows
    the shared runtime state; body.paused switches the CSS icon. */
export default function MotionToggle() {
  const quiet = useSyncExternalStore(subscribe, isQuiet, motionOnServer);
  // Idempotent. The drawer's toggle mounts before <main>, so on first load this
  // runs before any page effect reads isQuiet().
  useEffect(() => {
    initMotion();
  }, []);
  return (
    <button className="motion" onClick={() => setQuiet(!isQuiet())}>
      {quiet ? 'Play motion' : 'Pause motion'}
    </button>
  );
}
