'use client';

import { useLayoutEffect } from 'react';

/** What a kit mount function returns: its cleanup, or nothing. */
export type KitCleanup = () => void;
/**
 * A kit mount function, synchronous or lazy (a promise of the cleanup). The
 * signal is aborted when the component unmounts or `deps` change.
 */
export type KitMount = (signal: AbortSignal) => KitCleanup | void | Promise<KitCleanup | void>;

/**
 * Every kit mount runs through this one queue, so a mount never starts while
 * an earlier one (of any component) is still loading. Engines set property
 * handlers (`el.onclick`) and swap canvases on shared nodes; two overlapping
 * mounts on the same markup would undo each other on cleanup.
 */
let queue: Promise<void> = Promise.resolve();

function release(cleanup: KitCleanup | void) {
  try {
    cleanup?.();
  } catch (error) {
    console.error(error);
  }
}

/**
 * Run a kit engine mount function once the page's server-rendered markup is
 * in the DOM, and release it on unmount or when `deps` change.
 *
 * The mount may return its cleanup directly or a promise of it, so the engine
 * can be loaded lazily. Check the signal after the import so that a page left
 * while its chunk was loading never starts the engine:
 *
 *   useKitMount(async (signal) => {
 *     const { mountAbout } = await import('@/lib/kit/engine/about');
 *     if (!signal.aborted) return mountAbout();
 *   });
 *
 * - It runs in a layout effect and starts the mount in the microtask after
 *   React's commit, so a mount whose module is already loaded runs before the
 *   browser paints the new page, as the kit's render() does. The home page
 *   relies on this to show `/#portal` at stop 10 from its first frame: import
 *   `mountHome` statically there (a lazy import shows stop 0 until its chunk
 *   has loaded).
 * - Mounts are queued: each starts after the previous one has resolved, and a
 *   mount whose component unmounted before its turn never starts.
 * - React Strict Mode (development only) re-runs the effect once, when React
 *   flushes the commit's passive effects (usually after the first paint). An
 *   engine that has already started is then released and mounted again on
 *   fresh canvases. Production mounts once.
 * - Unmounting while the promise is pending aborts the signal and runs the
 *   cleanup as soon as it arrives, so nothing is left running. (A mount that
 *   ignores the signal starts on whatever markup is then in the DOM and is
 *   released straight away.)
 * - Errors thrown by a mount or its cleanup are logged, never thrown into
 *   React: the page stays usable without its animation.
 * - `deps` works like `useEffect` dependencies and defaults to `[]` (mount
 *   once). Pass e.g. `[slug]` when the same component instance should
 *   re-mount the engine for a new route param.
 */
export function useKitMount(mount: KitMount, deps: readonly unknown[] = []): void {
  useLayoutEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let cleanup: KitCleanup | void = undefined;
    queue = queue.then(async () => {
      if (signal.aborted) return;
      try {
        const fn = await mount(signal);
        if (signal.aborted) release(fn);
        else cleanup = fn;
      } catch (error) {
        console.error(error);
      }
    });
    return () => {
      controller.abort();
      const fn = cleanup;
      cleanup = undefined;
      release(fn);
    };
    // The mount function is intentionally read only when `deps` change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
