/* ============================================================
   WORKFOLIO — Activity data shared by the server fetchers and the
   client heatmaps. No server-only imports here.
   ============================================================ */

import type { ContributionDay } from '@/components/ContributionHeatmap';
import repoCommitsData from '@/data/repoCommits.json';

/** ISO date (YYYY-MM-DD) to count. */
export type DayCounts = Record<string, number>;

export interface GitHubActivity {
  username: string;
  days: DayCounts;
}

export interface LeetCodeActivity {
  username: string;
  days: DayCounts;
  rating?: number;
  contests?: number;
}

export interface DailySQLActivity {
  username: string;
  days: DayCounts;
  solved?: number;
}

export interface ActivityData {
  /** Date the data was fetched, so the first client render matches the static HTML. */
  fetchedOn: string;
  github: GitHubActivity | null;
  leetcode: LeetCodeActivity | null;
  dailysql: DailySQLActivity | null;
}

// Lower bounds for levels 1 to 4: 1-2, 3-5, 6-9, 10+ (GitHub's buckets).
export const ACTIVITY_THRESHOLDS = [1, 3, 6, 10];

const REPO_COMMITS = repoCommitsData as DayCounts;

/** Merge local repository commits into GitHub counts, keeping the larger count per day. */
export function withRepoCommits(days: DayCounts): DayCounts {
  const out = { ...days };
  for (const [date, count] of Object.entries(REPO_COMMITS)) {
    if (count > (out[date] || 0)) out[date] = count;
  }
  return out;
}

/** LeetCode's submissionCalendar (unix seconds to count, often a JSON string) as day counts. */
export function leetCodeCalendarToDays(raw: unknown): DayCounts | null {
  let parsed: Record<string, number> | null = null;
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return null;
    }
  } else if (raw && typeof raw === 'object') {
    parsed = raw as Record<string, number>;
  }
  if (!parsed) return null;
  const days: DayCounts = {};
  for (const [ts, count] of Object.entries(parsed)) {
    const date = new Date(Number(ts) * 1000).toISOString().slice(0, 10);
    days[date] = (days[date] || 0) + (Number(count) || 0);
  }
  return days;
}

const pad = (n: number) => String(n).padStart(2, '0');

export function localIsoDate(d = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** 53 weeks, Sunday first, ending on the Saturday of the week holding `todayIso`. */
export function buildYear(days: DayCounts, todayIso: string): ContributionDay[] {
  const [y, m, d] = todayIso.split('-').map(Number);
  const walker = new Date(Date.UTC(y, m - 1, d));
  walker.setUTCDate(walker.getUTCDate() + (6 - walker.getUTCDay()) - 370);
  const out: ContributionDay[] = [];
  for (let i = 0; i < 371; i++) {
    const iso = walker.toISOString().slice(0, 10);
    out.push({ date: iso, count: iso > todayIso ? 0 : days[iso] || 0 });
    walker.setUTCDate(walker.getUTCDate() + 1);
  }
  return out;
}
