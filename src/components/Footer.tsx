'use client';

import React from 'react';
import { portfolioData } from '@/data/portfolioData';
import { trackContactClicked } from '@/lib/posthog';

// Fixed at build time, so server and client agree; the scheduled rebuild keeps it current.
const YEAR = new Date(process.env.NEXT_PUBLIC_BUILD_TIME ?? Date.now()).getFullYear();

const SOCIALS = [
  { channel: 'github', label: 'github', href: portfolioData.socials.github },
  { channel: 'linkedin', label: 'linkedin', href: portfolioData.socials.linkedin },
  { channel: 'twitter', label: 'x', href: portfolioData.socials.twitter },
] as const;

const linkCls =
  'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] rounded focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#1D9BF0]';

function scrollToTop() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
}

export default function Footer() {
  return (
    <footer className="w-full border-t border-slate-200/80 dark:border-slate-800/80 bg-[#FAF9F6] dark:bg-[#000000] mt-4 sm:mt-6">
      <div className="max-w-[680px] w-full mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-[12.5px] sm:text-[13px]">
        <p className="whitespace-nowrap text-slate-500 dark:text-slate-400">
          &copy; {YEAR} {portfolioData.name}
        </p>

        <div className="flex shrink-0 items-center gap-3 sm:gap-4">
          <ul className="flex items-center gap-3 sm:gap-4" aria-label="Social profiles">
            {SOCIALS.map(({ channel, label, href }) => (
              <li key={channel}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkCls}
                  onClick={() => trackContactClicked({ channel, location: 'footer', url: href })}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>

          <span className="h-3.5 w-px bg-slate-200 dark:bg-slate-800" aria-hidden="true" />

          <button type="button" onClick={scrollToTop} className={`${linkCls} whitespace-nowrap cursor-pointer`}>
            back to top
          </button>
        </div>
      </div>
    </footer>
  );
}
