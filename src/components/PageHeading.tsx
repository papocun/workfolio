import type React from 'react';
import Link from 'next/link';
import { ArrowLeft } from '@keyline-icons/react';

/** A page title with a quiet way back to the homepage at the right edge of the column. */
export default function PageHeading({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <div className={`flex items-center justify-between gap-4 ${className}`}>
      <h1 className="text-inherit font-[inherit] leading-[inherit] tracking-[inherit]">{children}</h1>
      <Link
        href="/"
        className="group inline-flex shrink-0 items-center gap-1.5 py-2 text-[13.5px] font-normal tracking-normal text-slate-400 dark:text-[#71767B] hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
      >
        <ArrowLeft size={14} strokeWidth={1.75} aria-hidden="true" className="transition-transform duration-150 group-hover:-translate-x-0.5" />
        home
      </Link>
    </div>
  );
}
