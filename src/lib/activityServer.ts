/* ============================================================
   WORKFOLIO — Activity fetchers. Run on the server: during
   `next build` for the static export, per request in `next dev`.
   Each source fails on its own and returns null.
   ============================================================ */

import { CODING_PROFILE_CONFIGS } from '@/data/codingProfiles';
import {
  type ActivityData,
  type DailySQLActivity,
  type DayCounts,
  type GitHubActivity,
  type LeetCodeActivity,
  leetCodeCalendarToDays,
  localIsoDate,
  withRepoCommits,
} from '@/lib/activity';

export const GITHUB_USERNAME = process.env.GITHUB_USERNAME || 'papocun';

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
// Cache upstream responses for an hour in dev; a build always fetches fresh data.
const CACHE = { next: { revalidate: 3600 } } as const;
const TIMEOUT_MS = 10_000;

// The same public endpoint the browser refresh uses, so the count does not
// jump when the refresh lands.
async function fetchGitHub(username: string): Promise<GitHubActivity | null> {
  try {
    const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`, {
      headers: { 'User-Agent': 'workfolio-portfolio' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      ...CACHE,
    });
    if (!res.ok) return null;
    const json = await res.json();
    if (!Array.isArray(json?.contributions)) return null;
    const days: DayCounts = {};
    for (const c of json.contributions) if (c?.date) days[c.date] = Number(c.count) || 0;
    return { username, days: withRepoCommits(days) };
  } catch {
    return null;
  }
}

async function fetchLeetCode(username: string): Promise<LeetCodeActivity | null> {
  try {
    const res = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': BROWSER_UA,
        Referer: 'https://leetcode.com/',
        Origin: 'https://leetcode.com',
      },
      body: JSON.stringify({
        query: `query($username: String!) {
          matchedUser(username: $username) { userCalendar { submissionCalendar } }
          userContestRanking(username: $username) { rating attendedContestsCount }
        }`,
        variables: { username },
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      ...CACHE,
    });
    if (res.ok) {
      const json = await res.json();
      const days = leetCodeCalendarToDays(json?.data?.matchedUser?.userCalendar?.submissionCalendar);
      if (days) {
        const ranking = json?.data?.userContestRanking;
        return {
          username,
          days,
          rating: typeof ranking?.rating === 'number' ? Math.round(ranking.rating) : undefined,
          contests: typeof ranking?.attendedContestsCount === 'number' ? ranking.attendedContestsCount : undefined,
        };
      }
    }
  } catch {
    // Fall through to the public proxy.
  }

  try {
    const res = await fetch(`https://leetcode-api-faisalshohag.vercel.app/${encodeURIComponent(username)}`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      ...CACHE,
    });
    if (!res.ok) return null;
    const days = leetCodeCalendarToDays((await res.json())?.submissionCalendar);
    return days ? { username, days } : null;
  } catch {
    return null;
  }
}

async function fetchDailySQL(username: string): Promise<DailySQLActivity | null> {
  try {
    const res = await fetch(`https://dailysql.in/u/${encodeURIComponent(username)}`, {
      headers: { 'User-Agent': BROWSER_UA },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      ...CACHE,
    });
    if (!res.ok) return null;
    const html = await res.text();
    // The profile payload is embedded in the page as an escaped JSON string.
    const heat = html.match(/\\"heatmap\\":(\{[^}]*\})/);
    if (!heat) return null;
    const days: DayCounts = JSON.parse(heat[1].replace(/\\"/g, '"'));
    const solved = html.match(/\\"total_solved\\":\s*(\d+)/);
    return { username, days, solved: solved ? parseInt(solved[1], 10) : undefined };
  } catch {
    return null;
  }
}

export async function getActivityData(): Promise<ActivityData> {
  const [github, leetcode, dailysql] = await Promise.all([
    fetchGitHub(GITHUB_USERNAME),
    fetchLeetCode(CODING_PROFILE_CONFIGS.leetcode.username),
    fetchDailySQL(CODING_PROFILE_CONFIGS.dailysql.username),
  ]);
  return { fetchedOn: localIsoDate(), github, leetcode, dailysql };
}
