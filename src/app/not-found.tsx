import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft } from '@keyline-icons/react';

export const metadata: Metadata = {
  title: '404 — Page Not Found | Divyanshu Tiwari',
  description: 'The requested page could not be found.',
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <main className="site-shell flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
      <p className="font-mono text-[13px] tracking-[0.2em] text-slate-500 dark:text-[#71767B]">404</p>
      <h1 className="mt-4 text-[clamp(40px,5.4vw,60px)] font-extrabold text-slate-900 dark:text-slate-100 leading-none tracking-[-0.045em] text-balance lowercase">
        page not found
      </h1>
      <p className="mt-4 text-[clamp(18px,1.5vw,22px)] leading-[1.5] text-slate-600 dark:text-slate-300 text-pretty">
        This page doesn&apos;t exist or has moved.
      </p>
      <Link
        href="/"
        className="group mt-6 inline-flex min-h-11 items-center gap-1.5 px-3 text-[15px] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
      >
        <ArrowLeft size={14} strokeWidth={1.75} aria-hidden="true" className="transition-transform duration-150 group-hover:-translate-x-0.5 motion-reduce:transition-none" />
        home
      </Link>
    </main>
  );
}
