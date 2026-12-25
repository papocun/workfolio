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

/** The Red Fort in front of a faded skyline, with the sun. */
function Skyline() {
  return (
    <svg
      viewBox="0 0 132 44"
      width="132"
      height="44"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0 text-sky-500 dark:text-[#1D9BF0]"
    >
      {/* The city behind, faded so the fort stands in front of it */}
      <g opacity="0.45">
        <path d="M2 42.5h5V35h8v7.5h2V29h7v13.5h2V33h2c0-3.5 2-5.5 4.5-6.5 2.5 1 4.5 3 4.5 6.5h2V30h4" />
        <path d="M90 32h1c0-3.5 2-5.5 4-7 2 1.5 4 3.5 4 7h1v10.5h2V35h7v7.5h2V21h7v21.5h2V31h7v11.5h2" />
        <path d="M20.5 29v-4.5M31.5 26.5v-3M95 25v-3M113.5 21v-5.5M27 33h9M91 32h8" />
      </g>
      <path d="M2 42.5h128" />
      {/* Red Fort: two domed towers, the wall with its little domes, the pointed gate and the flag */}
      <path d="M42 42.5V17h9v25.5M81 42.5V17h9v25.5M41 17h11M80 17h11M42 26h9M81 26h9" />
      <path d="M42.5 17c0-4 1.5-6 4-7.5 2.5 1.5 4 3.500 4 7.500M46.500 9.500v-3M81.500 17c0-4 1.500-6 4-7.500 2.500 1.500 4 3.500 4 7.500M85.500 9.500v-3" />
      <path d="M51 23h30M53.500 23c0-3 1.500-4 3-5 1.500 1 3 2 3 5M63 23c0-3 1.500-4 3-5 1.500 1 3 2 3 5M72.500 23c0-3 1.500-4 3-5 1.500 1 3 2 3 5M66 18v-9l6 2-6 2" />
      <path d="M58 42.5V33c0-3.500 3-5.500 8-7.500 5 2 8 4 8 7.500v9.500M53 42.5v-7a1.800 1.800 0 0 1 3.500 0M75.500 35.500a1.800 1.800 0 0 1 3.500 0v7" />
      {/* Sun */}
      <circle cx="104" cy="11" r="3.5" />
      <path d="M104 3.5V5M104 17v1.5M96.5 11H98M110 11h1.5M98.7 5.7l1 1M108.3 15.3l1 1M98.7 16.3l1-1M108.3 6.7l1-1" />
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
