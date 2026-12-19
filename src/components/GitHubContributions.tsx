'use client';

import React, { useMemo, useState } from 'react';
import { ContributionHeatmap, HeatmapLegend } from '@/components/ContributionHeatmap';
import { HoverPreviewLink } from '@/components/ui/hover-preview-link';
import ProfilePreviewThumb from '@/components/ProfilePreviewThumb';
import { ACTIVITY_THRESHOLDS, buildYear, withRepoCommits, type DayCounts, type GitHubActivity } from '@/lib/activity';
import { useLiveRefresh, useToday } from '@/lib/activityHooks';

interface GitHubContributionsProps {
  username: string;
  /** Data fetched when the site was built; null if that fetch failed. */
  initial: GitHubActivity | null;
  fetchedOn: string;
  className?: string;
}

export default function GitHubContributions({
  username,
  initial,
  fetchedOn,
  className = '',
}: GitHubContributionsProps) {
  const [counts, setCounts] = useState<DayCounts | null>(initial?.days ?? null);
  const [failed, setFailed] = useState(false);
  const today = useToday(fetchedOn);

  // Pick up contributions made since the last build. CORS-enabled and cached at the edge.
  useLiveRefresh(async (signal) => {
    try {
      const res = await fetch(
        `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
        { signal }
      );
      if (!res.ok) throw new Error(`status ${res.status}`);
      const json = await res.json();
      if (!Array.isArray(json?.contributions)) throw new Error('bad payload');
      const days: DayCounts = {};
      for (const c of json.contributions) if (c?.date) days[c.date] = Number(c.count) || 0;
      setCounts(withRepoCommits(days));
    } catch (e) {
      if (!signal.aborted) setFailed(true);
      throw e;
    }
  }, username);

  const days = useMemo(() => (counts ? buildYear(counts, today) : []), [counts, today]);
  const total = useMemo(() => days.reduce((s, d) => s + d.count, 0), [days]);

  if (!counts) {
    return failed ? (
      <p className={`text-[13px] text-slate-500 dark:text-[#71767B] ${className}`}>GitHub activity unavailable</p>
    ) : (
      <div className={`h-32 w-full animate-pulse rounded-lg bg-slate-200/40 dark:bg-[#16181C]/50 ${className}`} aria-busy="true" aria-label="Loading GitHub contributions" />
    );
  }

  return (
    <section className={`flex w-full max-w-full min-w-0 flex-col gap-3 ${className}`} aria-label="GitHub Contributions Heatmap">
      <p className="text-[13px] text-slate-500 dark:text-[#71767B]">
        <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">{total.toLocaleString()}</span>{' '}
        contributions in the last year on{' '}
        <HoverPreviewLink
          href={`https://github.com/${username}`}
          title={`${username} on GitHub`}
          domain="github.com"
          image={<ProfilePreviewThumb src={`https://github.com/${username}.png?size=128`} alt="" tint="#24292f" />}
          className="font-medium text-slate-900 dark:text-slate-100 underline decoration-slate-400/50 underline-offset-2 hover:decoration-current"
        >
          GitHub
        </HoverPreviewLink>
      </p>
      <ContributionHeatmap data={days} thresholds={ACTIVITY_THRESHOLDS} />
      <HeatmapLegend className="self-end" />
    </section>
  );
}
