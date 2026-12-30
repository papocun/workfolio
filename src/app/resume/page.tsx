'use client';

import { useEffect, useState } from 'react';
import { Download, FileText, Lock } from '@keyline-icons/react';
import PageHeading from '@/components/PageHeading';
import { getAssetPath } from '@/lib/assetPath';
import { RESUME_LOCKED } from '@/data/site';
import { trackResumeClicked } from '@/lib/posthog';

const pdfUrl = getAssetPath('/files/Divyanshu-Tiwari-Resume.pdf');
const previewUrl = getAssetPath('/files/resume.webp');

const linksUrl = getAssetPath('/files/resume-links.json');

/** A clickable area over the preview image, in percentages of the page. */
interface PreviewLink {
  href: string;
  left: number;
  top: number;
  width: number;
  height: number;
}

const track = (location: string) => trackResumeClicked({ location, url: pdfUrl });

const buttonCls =
  'inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-slate-200/90 dark:border-[#2F3336] bg-white dark:bg-[#16181C] px-5 text-[14px] font-medium shadow-2xs';

export default function ResumePage() {
  // The preview is a picture, so the PDF's links are laid over it.
  const [links, setLinks] = useState<PreviewLink[]>([]);
  useEffect(() => {
    if (RESUME_LOCKED) return;
    fetch(linksUrl)
      .then((response) => (response.ok ? response.json() : []))
      .then(setLinks)
      .catch(() => {});
  }, []);

  return (
    <main className="site-shell pt-10 sm:pt-16 pb-16 sm:pb-24">
      <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12">
        <header>
          <span className="inline-flex size-11 items-center justify-center rounded-[10px] border border-slate-200/90 dark:border-[#2F3336] bg-white dark:bg-[#16181C] text-slate-900 dark:text-slate-100 shadow-2xs">
            <FileText size={20} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <PageHeading className="mt-5 text-[clamp(40px,3.8vw,48px)] font-extrabold leading-none tracking-[-0.045em] text-slate-900 dark:text-slate-100 lg:flex-col lg:items-start lg:gap-2">
            resume
          </PageHeading>
          <p className="mt-3 mb-5 text-[17px] leading-[1.55] text-slate-600 dark:text-slate-300 text-pretty">
            {RESUME_LOCKED ? 'My resume is locked for now.' : 'View and download my resume.'}
          </p>
          {RESUME_LOCKED ? (
            <button type="button" disabled className={`${buttonCls} cursor-not-allowed text-slate-400 dark:text-[#71767B]`}>
              <Download size={16} aria-hidden="true" />
              Download PDF
            </button>
          ) : (
            <a
              href={pdfUrl}
              download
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
          className="self-start max-h-[max(70vh,420px)] lg:max-h-[calc(100vh-12rem)] overflow-y-auto rounded-2xl border border-slate-200/90 dark:border-[#2F3336] bg-white dark:bg-[#16181C] shadow-2xs"
        >
          {RESUME_LOCKED ? (
            <div className="flex h-[420px] flex-col items-center justify-center gap-3 text-slate-400 dark:text-[#71767B]">
              <Lock size={24} strokeWidth={1.75} aria-hidden="true" />
              <p className="text-[14px]">Preview unavailable</p>
            </div>
          ) : (
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewUrl} alt="Resume of Divyanshu Tiwari" className="block w-full h-auto bg-white" />
              {links.map(({ href, ...area }) => (
                <a
                  key={href}
                  href={href}
                  aria-label={href.replace(/^(mailto:|https?:\/\/)/, '')}
                  target={href.startsWith('mailto:') ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  className="absolute rounded-[2px] hover:bg-sky-500/15 after:absolute after:inset-x-0 after:-inset-y-1.5"
                  style={{ left: `${area.left}%`, top: `${area.top}%`, width: `${area.width}%`, height: `${area.height}%` }}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
