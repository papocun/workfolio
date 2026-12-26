'use client';

import { useEffect } from 'react';
import { portfolioData } from '@/data/portfolioData';
import { trackResumeClicked } from '@/lib/posthog';
import Link from 'next/link';
import { RESUME_LOCKED } from '@/data/site';

export default function ResumePage() {
  useEffect(() => {
    if (RESUME_LOCKED) return;
    trackResumeClicked({
      location: 'resume_page_redirect',
      url: portfolioData.socials.resumeUrl,
    });
    window.location.replace(portfolioData.socials.resumeUrl);
  }, []);

  if (RESUME_LOCKED) {
    return (
      <main className="max-w-[680px] mx-auto px-6 pt-16 pb-20 text-center font-mono text-[14px] text-slate-500 dark:text-slate-400">
        <p className="mb-3">Resume is locked for now.</p>
        <Link href="/" className="text-slate-900 dark:text-slate-100 underline">
          Back to home
        </Link>
      </main>
    );
  }

  return (
    <main className="max-w-[680px] mx-auto px-6 pt-16 pb-20 text-center font-mono text-[14px] text-slate-500 dark:text-slate-400">
      <p className="mb-3">Opening verified resume…</p>
      <a
        href={portfolioData.socials.resumeUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() =>
          trackResumeClicked({
            location: 'resume_page_fallback_link',
            url: portfolioData.socials.resumeUrl,
          })
        }
        className="text-slate-900 dark:text-slate-100 underline"
      >
        Click here if you are not redirected automatically
      </a>
    </main>
  );
}

