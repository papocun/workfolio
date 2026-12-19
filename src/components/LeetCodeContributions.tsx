'use client';

import React, { useMemo, useState } from 'react';
import { ContributionHeatmap, HeatmapLegend } from '@/components/ContributionHeatmap';
import { HoverPreviewLink } from '@/components/ui/hover-preview-link';
import ProfilePreviewThumb from '@/components/ProfilePreviewThumb';
import { CODING_PROFILE_CONFIGS } from '@/data/codingProfiles';
import { ACTIVITY_THRESHOLDS, buildYear, leetCodeCalendarToDays, type DayCounts, type LeetCodeActivity } from '@/lib/activity';
import { useLiveRefresh, useToday } from '@/lib/activityHooks';

// Contests attended outside what LeetCode's API reports.
const CONTEST_OFFSET = 6;

interface LeetCodeContributionsProps {
  username: string;
  /** Data fetched when the site was built; null if that fetch failed. */
  initial: LeetCodeActivity | null;
  fetchedOn: string;
  className?: string;
}

export default function LeetCodeContributions({
  username,
  initial,
  fetchedOn,
  className = '',
}: LeetCodeContributionsProps) {
  const [counts, setCounts] = useState<DayCounts | null>(initial?.days ?? null);
  const [failed, setFailed] = useState(false);
  const today = useToday(fetchedOn);
  const rating = initial?.rating ?? CODING_PROFILE_CONFIGS.leetcode.baselineRating;
  const contests = typeof initial?.contests === 'number' ? initial.contests + CONTEST_OFFSET : undefined;

  // Pick up submissions made since the last build. LeetCode itself sends no CORS
  // headers, so this goes through a public proxy that does.
  useLiveRefresh(async (signal) => {
    try {
      const res = await fetch(`https://leetcode-api-faisalshohag.vercel.app/${encodeURIComponent(username)}`, { signal });
      if (!res.ok) throw new Error(`status ${res.status}`);
      const days = leetCodeCalendarToDays((await res.json())?.submissionCalendar);
      if (!days) throw new Error('bad payload');
      setCounts(days);
    } catch (e) {
      if (!signal.aborted) setFailed(true);
      throw e;
    }
  }, username);

  const days = useMemo(() => (counts ? buildYear(counts, today) : []), [counts, today]);
  const total = useMemo(() => days.reduce((s, d) => s + d.count, 0), [days]);

  if (!counts) {
    return failed ? (
      <p className={`text-[13px] text-slate-500 dark:text-[#71767B] ${className}`}>LeetCode activity unavailable</p>
    ) : (
      <div className={`h-32 w-full animate-pulse rounded-lg bg-slate-200/40 dark:bg-[#16181C]/50 ${className}`} aria-busy="true" aria-label="Loading LeetCode submissions" />
    );
  }

  return (
    <section className={`flex w-full max-w-full min-w-0 flex-col gap-3 ${className}`} aria-label="LeetCode Submissions Heatmap">
      <p className="text-[13px] text-slate-500 dark:text-[#71767B]">
        <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">{total.toLocaleString()}</span>{' '}
        submissions in the last year on{' '}
        <HoverPreviewLink
          href={`https://leetcode.com/u/${username}`}
          title={`${username} on LeetCode`}
          domain="leetcode.com"
          image={<ProfilePreviewThumb src={CODING_PROFILE_CONFIGS.leetcode.imageSrc} alt="" tint="#fff3e0" />}
          className="font-medium text-slate-900 dark:text-slate-100 underline decoration-slate-400/50 underline-offset-2 hover:decoration-current"
        >
          LeetCode
        </HoverPreviewLink>
        {typeof rating === 'number' && rating > 0 && (
          <>
            {' · '}Rating{' '}
            <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">{rating}</span>
          </>
        )}
        {typeof contests === 'number' && (
          <>
            {' · '}
            <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">{contests}</span> contests
          </>
        )}
      </p>
      <ContributionHeatmap data={days} thresholds={ACTIVITY_THRESHOLDS} />
      <HeatmapLegend className="self-end" />
    </section>
  );
}
