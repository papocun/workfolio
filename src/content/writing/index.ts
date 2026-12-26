import type { MDXContent } from 'mdx/types';
import { PRIVATE_LOADERS } from '@/content/private/loaders';

// One loader per post in src/data/writing.ts. Explicit imports let the
// bundler find every .mdx file; add a line here when you add a post.
export const POST_LOADERS: Record<string, () => Promise<{ default: MDXContent }>> = {
  'fundamentals-of-data-engineering': () => import('./fundamentals-of-data-engineering.mdx'),
  ...PRIVATE_LOADERS,
  'sql-patterns': () => import('./sql-patterns.mdx'),
  'advanced-python': () => import('./advanced-python.mdx'),
  'claude-skills': () => import('./claude-skills.mdx'),
  'writing-guide': () => import('./writing-guide.mdx'),
};
