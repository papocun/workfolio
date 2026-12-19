'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { localIsoDate } from '@/lib/activity';

/**
 * Today's date. Starts at the date the data was fetched so hydration matches
 * the static HTML, then moves to the visitor's real date after mount.
 */
export function useToday(initialIso: string): string {
  return useSyncExternalStore(subscribeNever, localIsoDate, () => initialIso);
}

const subscribeNever = () => () => {};

// Refresh live data at most this often (on mount and when the tab comes back).
const REFRESH_MS = 10 * 60 * 1000;

/**
 * Calls `refresh` once after mount, then again when the tab becomes visible
 * if the last refresh is older than 10 minutes. Errors keep the current data.
 */
export function useLiveRefresh(refresh: (signal: AbortSignal) => Promise<void>, key: string) {
  const refreshRef = useRef(refresh);
  useEffect(() => {
    refreshRef.current = refresh;
  });

  useEffect(() => {
    const controller = new AbortController();
    let last = 0;
    const run = () => {
      if (Date.now() - last < REFRESH_MS) return;
      last = Date.now();
      refreshRef.current(controller.signal).catch(() => {
        // Keep the data already on screen.
      });
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') run();
    };
    run();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      controller.abort();
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [key]);
}
