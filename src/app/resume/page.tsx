'use client';

import { Download, FileText, Lock } from '@keyline-icons/react';
import PageHeading from '@/components/PageHeading';
import { portfolioData } from '@/data/portfolioData';
import { RESUME_LOCKED } from '@/data/site';
import { trackResumeClicked } from '@/lib/posthog';

const fileId = portfolioData.socials.resumeUrl.match(/\/d\/([^/]+)/)?.[1];
const previewUrl = `https://drive.google.com/file/d/${fileId}/preview`;
const downloadUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;

const track = (location: string) => trackResumeClicked({ location, url: portfolioData.socials.resumeUrl });

const buttonCls =
  'inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-slate-200/90 dark:border-[#2F3336] bg-white dark:bg-[#16181C] px-5 text-[14px] font-medium shadow-2xs';

export default function ResumePage() {
  return (
    <main className="site-shell pt-10 sm:pt-16 pb-12 sm:pb-16">
      <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12">
        <header>
          <span className="inline-flex size-11 items-center justify-center rounded-[10px] border border-slate-200/90 dark:border-[#2F3336] bg-white dark:bg-[#16181C] text-slate-900 dark:text-slate-100 shadow-2xs">
            <FileText size={20} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <PageHeading className="mt-5 text-[28px] font-semibold leading-[1.15] tracking-[-0.045em] text-slate-900 dark:text-slate-100 lg:flex-col lg:items-start lg:gap-1">
            resume
          </PageHeading>
          <p className="mt-2 mb-6 text-[16px] leading-[1.65] text-slate-600 dark:text-slate-300 text-pretty">
            {RESUME_LOCKED ? 'My resume is locked for now.' : 'View and download my resume.'}
          </p>
          {RESUME_LOCKED ? (
            <button type="button" disabled className={`${buttonCls} cursor-not-allowed text-slate-400 dark:text-[#71767B]`}>
              <Download size={16} aria-hidden="true" />
              Download PDF
            </button>
          ) : (
            <a
              href={downloadUrl}
              onClick={() => track('resume_page_download')}
              className={`${buttonCls} text-slate-900 dark:text-slate-100 transition-colors hover:border-slate-900 dark:hover:border-slate-100`}
            >
              <Download size={16} aria-hidden="true" />
              Download PDF
            </a>
          )}
        </header>

        <section
          aria-label="Resume preview"
          className="h-[70vh] min-h-[420px] lg:h-[calc(100vh-12rem)] overflow-hidden rounded-2xl border border-slate-200/90 dark:border-[#2F3336] bg-white dark:bg-[#16181C] shadow-2xs"
        >
          {RESUME_LOCKED ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-slate-400 dark:text-[#71767B]">
              <Lock size={24} strokeWidth={1.75} aria-hidden="true" />
              <p className="text-[14px]">Preview unavailable</p>
            </div>
          ) : (
            <iframe src={previewUrl} title="Resume of Divyanshu Tiwari" className="size-full" />
          )}
        </section>
      </div>
    </main>
  );
}
