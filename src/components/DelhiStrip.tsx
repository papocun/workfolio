'use client';

import { useSyncExternalStore } from 'react';

const format = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Kolkata',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

// Re-reads on each minute boundary, and when a background tab comes back.
function subscribe(onChange: () => void) {
  let timer = 0;
  const schedule = () => {
    timer = window.setTimeout(() => {
      onChange();
      schedule();
    }, 60_000 - (Date.now() % 60_000) + 50);
  };
  schedule();
  document.addEventListener('visibilitychange', onChange);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener('visibilitychange', onChange);
  };
}

/** India Gate, with the Qutub Minar and a domed block either side. */
function Skyline() {
  return (
    <svg
      viewBox="0 0 112 36"
      width="112"
      height="36"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0 text-sky-500 dark:text-[#1D9BF0]"
    >
      <path d="M3 34.5h106" />
      {/* India Gate: bowl, stepped attic, cornice, piers and the arch */}
      <path d="M52 4q4 2.4 8 0" />
      <path d="M49 9V6.5h14V9M45.5 14V9h21v5" />
      <path d="M42 14h28M43.5 16.5h25" />
      <path d="M45 16.5v18M67 16.5v18" />
      <path d="M50.5 34.5V24.5a5.5 5.5 0 0 1 11 0v10" />
      <path d="M45 24.500h5.500M61.500 24.500H67" />
      {/* Qutub Minar */}
      <path d="M14 34.5 16 9h3l2 25.5M15.6 14h3.8M15 20h5M14.6 27h5.8M16.5 9V6h2v3" />
      {/* Arched pavilion */}
      <path d="M27 34.500V29a4 4 0 0 1 8 0v5.500M31 25v-2.5" />
      {/* Domed block */}
      <path d="M78 34.500V27h24v7.500M84 27c0-4.500 2.700-7.500 6-7.500s6 3 6 7.500M90 19.500V16M82 34.500V31M98 34.500V31" />
    </svg>
  );
}

export default function DelhiStrip({ className = '' }: { className?: string }) {
  // The page is built ahead of time, so the server renders no time at all.
  const time = useSyncExternalStore(subscribe, () => format.format(new Date()), () => null);

  return (
    <div className={`flex flex-wrap items-end gap-x-3 gap-y-1 select-none ${className}`}>
      <Skyline />
      <p className="text-[12.5px] sm:text-[13px] font-mono leading-none text-slate-500 dark:text-[#9CA3AF]">
        Delhi, India
        <span aria-hidden="true" className="mx-2 text-slate-400 dark:text-slate-500">
          ·
        </span>
        <span className="inline-block min-w-[12ch] tabular-nums">{time ? `${time} IST` : ''}</span>
      </p>
    </div>
  );
}
