/* ============================================================
   WORKFOLIO — TypeScript Type Definitions
   Single source of truth for all portfolio data structures.
   ============================================================ */

/** Social media and external profile links. */
export interface SocialLinks {
  github: string;
  linkedin: string;
  twitter?: string;
  leetcode?: string;
  dailysql?: string;
  stratascratch?: string;
  resumeUrl: string;
}

/** Educational qualification. */
export interface Education {
  institution: string;
  degree: string;
  period: string;
}

/** Achievement, award, or credential entry. */
export interface Achievement {
  title: string;
  subtitle: string;
  description: string;
  badgeText?: string;
}

/** Top-level portfolio data shape. */
export interface PersonalProfile {
  name: string;
  location: string;
  email: string;
  socials: SocialLinks;
  education: Education;
  achievements: Achievement[];
}
