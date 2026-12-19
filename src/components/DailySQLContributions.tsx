'use client';

import React, { useMemo } from 'react';
import { ContributionHeatmap, HeatmapLegend } from '@/components/ContributionHeatmap';
import { HoverPreviewLink } from '@/components/ui/hover-preview-link';
import ProfilePreviewThumb from '@/components/ProfilePreviewThumb';
import { CODING_PROFILE_CONFIGS } from '@/data/codingProfiles';
import { buildYear, type DailySQLActivity } from '@/lib/activity';
import { useToday } from '@/lib/activityHooks';

interface Props {
  /**
   * Data fetched when the site was built; null if that fetch failed.
   * dailysql.in sends no CORS headers, so the browser cannot refresh it:
   * the scheduled rebuild keeps it current.
   */
  initial: DailySQLActivity | null;
  fetchedOn: string;
  className?: string;
}

export default function DailySQLContributions({ initial, fetchedOn, className = '' }: Props) {
  const today = useToday(fetchedOn);
  const days = useMemo(() => (initial ? buildYear(initial.days, today) : []), [initial, today]);
  const yearTotal = useMemo(() => days.reduce((s, d) => s + d.count, 0), [days]);

  if (!initial) {
    return <p className={`text-[13px] text-slate-500 dark:text-[#71767B] ${className}`}>DailySQL activity unavailable</p>;
  }

  const { username, solved } = initial;
  const strong = 'font-semibold text-slate-900 dark:text-slate-100 tabular-nums';
  return (
    <section className={`flex w-full max-w-full min-w-0 flex-col gap-3 ${className}`} aria-label="DailySQL Submissions Heatmap">
      <p className="text-[13px] text-slate-500 dark:text-[#71767B]">
        <span className={strong}>{yearTotal.toLocaleString()}</span> submissions in the last year on{' '}
        <HoverPreviewLink
          href={CODING_PROFILE_CONFIGS.dailysql.url}
          title={`${username} on DailySQL`}
          domain="dailysql.in"
          image={<ProfilePreviewThumb src={CODING_PROFILE_CONFIGS.dailysql.imageSrc} alt="" tint="#e0f2fe" />}
          className="font-medium text-slate-900 dark:text-slate-100 underline decoration-slate-400/50 underline-offset-2 hover:decoration-current"
        >
          DailySQL
        </HoverPreviewLink>
        {typeof solved === 'number' && (
          <>
            {' · '}
            <span className={strong}>{solved}</span> solved
          </>
        )}
      </p>
      <ContributionHeatmap data={days} />
      <HeatmapLegend className="self-end" />
    </section>
  );
}
