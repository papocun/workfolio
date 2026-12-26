import type { Metadata } from 'next';
import PostList from '@/components/writing/PostList';
import { getPosts } from '@/data/writing';
import { SITE_URL } from '@/data/site';
import PageHeading from '@/components/PageHeading';
import { proseMeasure, sectionRule } from '@/components/layout';

const DESCRIPTION = 'Exploring data engineering, AI systems, and the principles behind building reliable software.';

export const metadata: Metadata = {
  title: 'Writing',
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/writing/` },
  openGraph: {
    title: 'Writing · Divyanshu Tiwari',
    description: DESCRIPTION,
    url: `${SITE_URL}/writing/`,
    type: 'website',
  },
  twitter: { title: 'Writing · Divyanshu Tiwari', description: DESCRIPTION },
};

export default function WritingPage() {
  const posts = getPosts();

  return (
    <main className="site-shell pt-10 sm:pt-16 pb-12 sm:pb-16">
      <PageHeading className="text-[32px] sm:text-[48px] font-semibold text-slate-900 dark:text-slate-100 leading-[1.08] tracking-[-0.05em] mb-4 lowercase">
        writing
      </PageHeading>
      <p className={`${proseMeasure} text-[16px] sm:text-[18px] leading-[1.65] text-slate-600 dark:text-slate-300 text-pretty`}>
        {DESCRIPTION}
      </p>

      <hr className={sectionRule} />

      {posts.length > 0 ? (
        <PostList posts={posts} />
      ) : (
        <p className="text-[15px] text-slate-500 dark:text-slate-400">The first post is on its way.</p>
      )}
    </main>
  );
}
