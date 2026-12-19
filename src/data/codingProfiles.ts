/* ============================================================
   WORKFOLIO — Coding profiles: platform, username, link and avatar.
   ============================================================ */

export type CodingPlatformId = 'leetcode' | 'dailysql' | 'stratascratch';

export interface CodingProfileConfig {
  id: CodingPlatformId;
  platform: string;
  username: string;
  /** Contest rating shown until the live LeetCode data loads. */
  baselineRating?: number;
  url: string;
  imageSrc: string;
}

export const CODING_PROFILE_CONFIGS: Record<CodingPlatformId, CodingProfileConfig> = {
  leetcode: {
    id: 'leetcode',
    platform: 'LeetCode',
    username: '21_dvynshx',
    baselineRating: 1652,
    url: 'https://leetcode.com/u/21_dvynshx/',
    imageSrc: '/images/code/leetcode.png',
  },
  dailysql: {
    id: 'dailysql',
    platform: 'DailySQL',
    username: 'divyanshutiwari281',
    url: 'https://dailysql.in/u/divyanshutiwari281',
    imageSrc: '/images/code/dailysql.jpg',
  },
  stratascratch: {
    id: 'stratascratch',
    platform: 'StrataScratch',
    username: 'papocun',
    url: 'https://platform.stratascratch.com/user/papocun',
    imageSrc: '/images/code/stratascratch.jpg',
  },
};
