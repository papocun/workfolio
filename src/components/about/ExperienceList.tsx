'use client';

import { useState } from 'react';
import { listRow } from '@/components/layout';
import { ChevronDown, ArrowRight } from '@keyline-icons/react';
import type { TimelineExperienceItem } from '@/components/ExperienceTimeline';
import { SkillChip } from '@/components/SkillsSection';

/** Expandable work history for the about page. Every entry starts collapsed. */
export default function ExperienceList({ experiences }: { experiences: TimelineExperienceItem[] }) {
  const [open, setOpen] = useState<Record<string, boolean>>({});

  return (
    <ul className="divide-y divide-slate-200/80 dark:divide-[#2F3336]/60">
      {experiences.map((exp) => {
        const isOpen = !!open[exp.id];
        const panelId = `about-exp-${exp.id}`;

        return (
          <li key={exp.id} className={`${listRow} min-w-0`}>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpen((prev) => ({ ...prev, [exp.id]: !prev[exp.id] }))}
              className="group block w-full min-w-0 text-left cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D9BF0] focus-visible:ring-offset-4 focus-visible:ring-offset-[#FAF9F6] dark:focus-visible:ring-offset-black"
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                <span className="min-w-0 text-[15px] sm:text-[16px] tracking-tight">
                  <span className="text-slate-900 dark:text-slate-100">{exp.company}</span>
                  <span className="mx-2 text-slate-400 dark:text-slate-500" aria-hidden="true">·</span>
                  <span className="text-[14px] sm:text-[15px] text-slate-500 dark:text-[#9CA3AF]">{exp.role}</span>
                </span>
                {/* On phones the date wraps under the role and the chevron sits at the far right. */}
                <span className="flex shrink-0 items-center justify-between gap-3 text-[12px] sm:text-[12.5px] font-mono tabular-nums text-slate-500 dark:text-[#71767B]">
                  {exp.period}
                  <ChevronDown
                    size={16}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className={`shrink-0 transition-transform duration-200 motion-reduce:transition-none ${isOpen ? 'rotate-180' : ''}`}
                  />
                </span>
              </div>

              <p className="mt-2.5 text-[14px] sm:text-[15px] leading-[1.65] text-slate-600 dark:text-slate-300 text-pretty">
                {exp.summary}
              </p>
            </button>

            <div
              id={panelId}
              inert={!isOpen}
              className={`grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${
                isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
              }`}
            >
              <div className="overflow-hidden min-w-0">
                <ul className="max-w-[90ch] pt-4 space-y-2">
                  {exp.narrative.map((d) => (
                    <li
                      key={d}
                      className="flex items-start gap-2.5 text-[14px] sm:text-[15px] leading-[1.65] text-slate-600 dark:text-slate-300"
                    >
                      <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" className="text-[#1D9BF0] shrink-0 mt-1" />
                      <span className="text-pretty">{d}</span>
                    </li>
                  ))}
                </ul>
                <ul className="flex flex-wrap gap-2 pt-3" aria-label="Tech">
                  {exp.technologies.map((tech) => (
                    <SkillChip key={tech} name={tech} />
                  ))}
                </ul>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
