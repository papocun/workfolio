/* ============================================================
   WORKFOLIO — Markdown for AI agents: /llms.txt and /llms-full.txt
   (https://llmstxt.org). Built from the same data modules the site
   renders, so the files never drift from what visitors see.
   ============================================================ */

import { portfolioData } from '@/data/portfolioData';
import { EXPERIENCES } from '@/data/experiences';
import { FEATURED_REPOS } from '@/data/featuredProjects';
import { SKILL_GROUPS } from '@/data/skills';
import { CODING_PROFILE_CONFIGS } from '@/data/codingProfiles';
import { getPublishedPosts } from '@/data/writing';
import { INTRO_TEXT, JOB_TITLE, RESUME_LOCKED, SITE_DESCRIPTION, SITE_URL } from '@/data/site';

const { name, location, email, socials, achievements, education } = portfolioData;

const summary = `> ${SITE_DESCRIPTION}`;

const facts = [
  `- Role: ${JOB_TITLE}`,
  `- Location: ${location}`,
  `- Website: ${SITE_URL}/`,
  `- Email: ${email}`,
].join('\n');

const projectLinks = FEATURED_REPOS.map((p) => `- [${p.name}](${p.url}): ${p.description}`).join('\n');

const experienceLinks = EXPERIENCES.map(
  (e) => `- ${e.role}, ${e.company} (${[e.period, e.location].filter(Boolean).join(', ')}): ${e.summary}`
).join('\n');

const codingProfiles = Object.values(CODING_PROFILE_CONFIGS)
  .map((p) => `- [${p.platform}](${p.url}): @${p.username}`)
  .join('\n');

const posts = getPublishedPosts();
const writingLinks = [
  `- [Writing](${SITE_URL}/writing/): Notes on what I learn`,
  ...posts.map((p) => `- [${p.title}](${SITE_URL}/writing/${p.slug}/) (${p.date}): ${p.description}`),
].join('\n');

const profileLinks = [
  `- [GitHub](${socials.github})`,
  `- [LinkedIn](${socials.linkedin})`,
  `- [X](${socials.twitter})`,
  ...(RESUME_LOCKED ? [] : [`- [Resume](${socials.resumeUrl})`]),
].join('\n');

export const LLMS_TXT_CONTENT = `# ${name}

${summary}

${facts}

## About

${INTRO_TEXT}

## Experience

${experienceLinks}

## Projects

${projectLinks}

## Skills

${SKILL_GROUPS.map((g) => `- ${g.category}: ${g.skills.join(', ')}`).join('\n')}

## Writing

${writingLinks}

## Code

${codingProfiles}

## Profiles

- [Homepage](${SITE_URL}/): Portfolio, activity, projects, skills and experience
${profileLinks}

## Optional

- [Full content](${SITE_URL}/llms-full.txt): Every section of the site in one file, with project and experience details
`;

const experienceFull = EXPERIENCES.map(
  (e) => `### ${e.role} — ${e.company}

- Period: ${e.period}${e.location ? `\n- Location: ${e.location}` : ''}
- Technologies: ${e.technologies.join(', ')}

${e.summary}

${e.narrative.map((n) => `- ${n}`).join('\n')}`
).join('\n\n');

const projectsFull = FEATURED_REPOS.map(
  (p) => `### ${p.name}

${p.description}

- Stack: ${p.tags.join(', ')}
- Source: ${p.url}${p.liveUrl ? `\n- Live: ${p.liveUrl}` : ''}`
).join('\n\n');

const achievementsFull = achievements
  .map((a) => `- ${a.title} (${a.subtitle}): ${a.description}`)
  .join('\n');

export const LLMS_FULL_TXT_CONTENT = `# ${name}

${summary}

${facts}

## About

${INTRO_TEXT}

## Experience

${experienceFull}

## Projects

${projectsFull}

## Skills

${SKILL_GROUPS.map((g) => `### ${g.category}\n\n${g.skills.map((s) => `- ${s}`).join('\n')}`).join('\n\n')}

## Achievements

${achievementsFull}

## Education

- ${education.degree}, ${education.institution} (${education.period})

## Writing

${writingLinks}

## Code

${codingProfiles}

## Profiles

${profileLinks}
`;

/** Markdown served instead of HTML when an agent asks for text/markdown (see middleware). */
export function getMarkdownForPath(pathname: string): string | null {
  const normalized = pathname.replace(/\/$/, '').toLowerCase() || '/';
  switch (normalized) {
    case '/':
      return LLMS_FULL_TXT_CONTENT;
    case '/llms.txt':
      return LLMS_TXT_CONTENT;
    case '/llms-full.txt':
      return LLMS_FULL_TXT_CONTENT;
    default:
      return null;
  }
}
