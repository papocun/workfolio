'use client';

import dynamic from 'next/dynamic';
import { useSyncExternalStore } from 'react';

// Downloaded only where it is shown.
const RicochetGame = dynamic(() => import('./RicochetGame'), { ssr: false });

/** Keep in step with `.home-hero` in globals.css. */
const DESKTOP = '(min-width: 1024px) and (hover: hover) and (pointer: fine)';

function subscribe(listener: () => void) {
  const query = window.matchMedia(DESKTOP);
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
}

/** Computers only. Phones, tablets and narrow windows get no markup, timers or requests. */
export default function RicochetSlot() {
  const shown = useSyncExternalStore(subscribe, () => window.matchMedia(DESKTOP).matches, () => false);
  if (!shown) return null;
  return (
    <aside aria-label="Ricochet game">
      <RicochetGame />
    </aside>
  );
}
