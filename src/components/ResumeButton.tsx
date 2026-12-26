'use client';

import React from 'react';
import { ArrowRight } from '@keyline-icons/react';
import { RESUME_LOCKED } from '@/data/site';

interface ResumeButtonProps {
  href?: string;
  className?: string;
}

export default function ResumeButton({
  href,
  className = '',
}: ResumeButtonProps) {
  return (
    <a
      href={RESUME_LOCKED ? undefined : href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Resume"
      className={`group relative inline-flex h-8 items-center justify-center overflow-hidden rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#16181C] px-3.5 text-[12.5px] font-medium text-slate-800 dark:text-slate-200 transition-all duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] hover:border-slate-900 dark:hover:border-slate-100 shadow-2xs select-none cursor-pointer ${className}`}
    >
      {/* Default Layer (Leaves on hover: ease-in) */}
      <span className="inline-flex items-center gap-1.5 transition-all duration-200 ease-in group-hover:-translate-y-8 group-hover:opacity-0">
        <span>resume</span>
        <ArrowRight size={12} strokeWidth={2.25} className="translate-y-[0.5px]" aria-hidden="true" />
      </span>

      {/* Hover Slide-up Layer (Enters from bottom: ease-out) */}
      <div
        className="absolute inset-0 z-10 flex h-full w-full items-center justify-center gap-1.5 bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 transition-all duration-250 ease-out translate-y-full opacity-0 group-hover:translate-y-0 group-hover:opacity-100"
        aria-hidden="true"
      >
        <span>resume</span>
        <ArrowRight size={12} strokeWidth={2.25} className="translate-y-[0.5px] group-hover:translate-x-0.5 transition-transform duration-200 ease-out" aria-hidden="true" />
      </div>
    </a>
  );
}
