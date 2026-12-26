/* ============================================================
   WORKFOLIO — Writing: the list of posts.
   Plain data: the writing pages, homepage section, sitemap and
   llms files all read it. Each post's body lives in
   src/content/writing/<slug>.mdx, and its images in
   public/images/writing/<slug>/.
   Posts whose source is not in this repo come from src/content/private
   (see scripts/sync-private-content.mjs).

   To publish a post: write the .mdx file, then set draft: false.
   Drafts show in `npm run dev` only and are left out of the build.
   ============================================================ */

import { PRIVATE_POSTS } from '@/content/private';

export interface WritingPost {
  /** URL and file name: /writing/<slug>/ and src/content/writing/<slug>.mdx */
  slug: string;
  title: string;
  /** One or two sentences for the list, search results and link previews. */
  description: string;
  /** Publish date, YYYY-MM-DD. */
  date: string;
  tags: string[];
  draft: boolean;
  /** Banner at the top of the post, also used for link previews. */
  cover?: { src: string; alt: string; width: number; height: number };
}

export const WRITING_POSTS: WritingPost[] = [
  ...PRIVATE_POSTS,
  {
    slug: 'fundamentals-of-data-engineering',
    title: 'What I learned from Fundamentals of Data Engineering',
    description: 'My notes and takeaways from the book Fundamentals of Data Engineering.',
    date: '2026-12-19',
    tags: ['Data Engineering', 'Books'],
    draft: true,
  },
  {
    slug: 'sql-patterns',
    title: '10 SQL patterns you will find everywhere',
    description: 'Ten SQL patterns that keep coming up in real queries.',
    date: '2026-12-19',
    tags: ['SQL'],
    draft: true,
  },
  {
    slug: 'advanced-python',
    title: 'Advanced Python: what I learned',
    description: 'The advanced Python ideas I learned and now use.',
    date: '2026-12-19',
    tags: ['Python'],
    draft: true,
  },
  {
    slug: 'claude-skills',
    title: 'The Claude skills I use every day',
    description: 'The Claude skills in my daily workflow, and what each one does for me.',
    date: '2026-12-19',
    tags: ['AI', 'Tools'],
    draft: true,
  },
  {
    // Shows every formatting option a post can use. Never published.
    slug: 'writing-guide',
    title: 'Writing guide (draft only)',
    description: 'Every formatting option a post can use: headings, code, tables, images and callouts.',
    date: '2026-12-19',
    tags: ['Guide'],
    draft: true,
  },
];

const isDev = process.env.NODE_ENV === 'development';

/** Posts to show, newest first. Drafts are included only in development. */
export function getPosts(): WritingPost[] {
  return WRITING_POSTS.filter((p) => isDev || !p.draft).sort((a, b) => b.date.localeCompare(a.date));
}

/** Published posts only, for the sitemap and llms files. */
export function getPublishedPosts(): WritingPost[] {
  return WRITING_POSTS.filter((p) => !p.draft).sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(slug: string): WritingPost | undefined {
  return getPosts().find((p) => p.slug === slug);
}

/** "19 Dec 2026", the same on server and client. */
export function formatPostDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
