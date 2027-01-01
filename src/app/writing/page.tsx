import type { Metadata } from 'next';
import PostList from '@/components/writing/PostList';
import { getPosts } from '@/data/writing';
import { SHARE_IMAGE, SITE_URL } from '@/data/site';
import PageHeading from '@/components/PageHeading';
import { leadText, pageTitle, proseMeasure, sectionRule } from '@/components/layout';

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
    images: [SHARE_IMAGE],
  },
  twitter: { title: 'Writing · Divyanshu Tiwari', description: DESCRIPTION },
};

export default function WritingPage() {
  const posts = getPosts();

  return (
    <main className="site-shell pt-10 sm:pt-16 pb-16 sm:pb-24">
      <PageHeading className={`${pageTitle} mb-4 lowercase`}>
        writing
      </PageHeading>
      <p className={`${proseMeasure} ${leadText} text-slate-600 dark:text-slate-300 text-pretty`}>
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
