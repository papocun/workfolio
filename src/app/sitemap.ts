import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/data/site';
import { getPublishedPosts } from '@/data/writing';

export const dynamic = 'force-static';

// Canonical, indexable pages: the homepage, the about page, the writing list and each
// published post. /resume is a noindex redirect, and /llms.txt and
// /llms-full.txt are text files for agents.
export default function sitemap(): MetadataRoute.Sitemap {
  const built = new Date(process.env.NEXT_PUBLIC_BUILD_TIME ?? Date.now());
  const posts = getPublishedPosts();
  return [
    { url: `${SITE_URL}/`, lastModified: built, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${SITE_URL}/about/`, lastModified: built, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/writing/`, lastModified: built, changeFrequency: 'weekly', priority: 0.8 },
    ...posts.map((p) => ({
      url: `${SITE_URL}/writing/${p.slug}/`,
      lastModified: new Date(`${p.date}T00:00:00Z`),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
}
