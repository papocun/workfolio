'use client';

import { SkillChip } from '@/components/SkillsSection';
import { useState } from 'react';
import { SquareArrowOutUpRight, ChevronDown } from '@keyline-icons/react';
import { GithubIcon } from '@/components/BrandIcons';

import { listRow, sectionHeading } from '@/components/layout';
import { FEATURED_REPOS } from '@/data/featuredProjects';

const linkCls =
  'inline-flex items-center gap-1.5 py-1.5 -my-1.5 text-[13px] font-medium text-slate-800 dark:text-slate-100 hover:text-sky-500 dark:hover:text-[#1D9BF0] transition-colors';

export default function FeaturedProjects() {
  const [open, setOpen] = useState<Record<string, boolean>>(
    () => Object.fromEntries(FEATURED_REPOS.map((r) => [r.name, false]))
  );

  return (
    <section className="w-full max-w-full min-w-0" aria-label="Projects">
      <h2 className={sectionHeading}>
        Projects
      </h2>

      <div className="divide-y divide-slate-200/80 dark:divide-[#2F3336]/60">
        {FEATURED_REPOS.map((repo) => {
          const isOpen = open[repo.name];
          const panelId = `proj-${repo.name}`;
          return (
            <div key={repo.name} className={listRow}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen((o) => ({ ...o, [repo.name]: !o[repo.name] }))}
                className="block w-full text-left cursor-pointer"
              >
              <div className="flex w-full items-center justify-between gap-3">
                <span className="min-w-0 truncate text-[15px] sm:text-[16px] font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                  {repo.name}
                </span>
                <span className="flex shrink-0 items-center gap-2.5 text-[12px] sm:text-[12.5px] font-mono text-slate-500 dark:text-[#71767B]">
                  <ChevronDown
                    size={16}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </span>
              </div>
              <p
                className={`mt-2.5 text-[14px] sm:text-[15px] leading-[1.65] text-slate-600 dark:text-slate-300 text-pretty ${
                  isOpen ? '' : 'line-clamp-1 lg:line-clamp-none'
                }`}
              >
                {repo.description}
              </p>
            </button>

              <div
                id={panelId}
                className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                  isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="pt-3">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                      <ul className="flex flex-wrap gap-2" aria-label="Tech">
                        {repo.tags.map((t) => (
                          <SkillChip key={t} name={t} />
                        ))}
                      </ul>
                      <div className="flex shrink-0 items-center gap-4">
                        {repo.liveUrl && (
                          <a href={repo.liveUrl} target="_blank" rel="noopener noreferrer" className={linkCls}>
                            <SquareArrowOutUpRight size={16} strokeWidth={1.75} aria-hidden="true" /> Live
                          </a>
                        )}
                        <a href={repo.url} target="_blank" rel="noopener noreferrer" className={linkCls}>
                          <GithubIcon size={16} aria-hidden="true" /> Source
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
