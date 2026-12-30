import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from '@keyline-icons/react';
import { formatPostDate, getPost, getPosts } from '@/data/writing';
import { POST_LOADERS } from '@/content/writing';
import { readingMinutes } from '@/lib/writingServer';
import { portfolioData } from '@/data/portfolioData';
import { SITE_URL } from '@/data/site';
import { getAssetPath } from '@/lib/assetPath';
import Upvote from '@/components/writing/Upvote';

type Params = { params: Promise<{ slug: string }> };

// Static export refuses an empty list, so with no published posts yet it
// builds one placeholder path that renders the 404 page.
const NO_POSTS_SLUG = '_none';

export function generateStaticParams() {
  const slugs = getPosts().map((p) => ({ slug: p.slug }));
  return slugs.length > 0 ? slugs : [{ slug: NO_POSTS_SLUG }];
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  const url = `${SITE_URL}/writing/${post.slug}/`;
  const images = post.cover ? [{ ...post.cover, url: `${SITE_URL}${post.cover.src}` }] : undefined;
  return {
    title: post.title,
    description: post.description,
    keywords: post.tags,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.description,
      url,
      type: 'article',
      publishedTime: post.date,
      authors: [portfolioData.name],
      tags: post.tags,
      images,
    },
    twitter: { card: images ? 'summary_large_image' : 'summary', title: post.title, description: post.description, images },
    ...(post.draft ? { robots: { index: false, follow: false } } : {}),
  };
}

const navLinkCls =
  'group inline-flex items-center gap-1.5 text-[13.5px] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors';

export default async function PostPage({ params }: Params) {
  const { slug } = await params;
  const post = getPost(slug);
  const load = POST_LOADERS[slug];
  if (!post || !load) notFound();

  const { default: Body } = await load();
  const posts = getPosts();
  const index = posts.findIndex((p) => p.slug === slug);
  // The list is newest first: "newer" sits before this post, "older" after it.
  const newer = index > 0 ? posts[index - 1] : undefined;
  const older = index < posts.length - 1 ? posts[index + 1] : undefined;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    url: `${SITE_URL}/writing/${post.slug}/`,
    ...(post.cover ? { image: `${SITE_URL}${post.cover.src}` } : {}),
    keywords: post.tags.join(', '),
    author: { '@id': `${SITE_URL}/#person` },
    isPartOf: { '@id': `${SITE_URL}/#website` },
  };

  return (
    <main className="site-shell pt-10 sm:pt-16 pb-16 sm:pb-24">
      <div className="max-w-[680px] mx-auto">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        <Link href="/writing/" className={navLinkCls}>
          <ArrowLeft size={14} strokeWidth={1.75} aria-hidden="true" className="transition-transform duration-150 group-hover:-translate-x-0.5" />
          writing
        </Link>

        <article className="mt-8 sm:mt-10">
          <header>
            <h1 className="text-[clamp(33px,4.4vw,48px)] font-extrabold text-slate-900 dark:text-slate-100 leading-[1.08] tracking-[-0.045em] text-balance">
              {post.title}
            </h1>
            <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] font-mono text-slate-500 dark:text-[#71767B]">
              <time dateTime={post.date}>{formatPostDate(post.date)}</time>
              <span aria-hidden="true">·</span>
              <span>{readingMinutes(post.slug)} min read</span>
              {post.tags.length > 0 && <span aria-hidden="true">·</span>}
              {post.tags.map((t) => (
                <span key={t} className="lowercase">
                  #{t.replace(/\s+/g, '-')}
                </span>
              ))}
            </p>
          </header>

          <hr className="border-t border-slate-200/80 dark:border-[#2F3336]/60 my-8 sm:my-11" />

          {post.cover && (
            <span className="writing-figure mb-8 sm:mb-10">
              {/* Static export: next/image would ship unoptimised anyway. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getAssetPath(post.cover.src)}
                alt={post.cover.alt}
                width={post.cover.width}
                height={post.cover.height}
                fetchPriority="high"
              />
            </span>
          )}

          <div className="writing-prose">
            <Body />
          </div>
        </article>

        <Upvote slug={post.slug} />

        {(newer || older) && (
          <nav
            aria-label="More writing"
            className="mt-14 sm:mt-16 grid grid-cols-1 sm:grid-cols-2 gap-5 border-t border-slate-200/80 dark:border-[#2F3336]/60 pt-7"
          >
            {older ? (
              <Link href={`/writing/${older.slug}/`} className="group block">
                <span className="block text-[14px] font-mono text-slate-400 dark:text-[#71767B]">previous</span>
                <span className="mt-1 block text-[17px] font-semibold tracking-[-0.02em] text-slate-900 dark:text-slate-100 group-hover:text-sky-500 dark:group-hover:text-[#1D9BF0] transition-colors">
                  {older.title}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {newer && (
              <Link href={`/writing/${newer.slug}/`} className="group block sm:text-right">
                <span className="block text-[14px] font-mono text-slate-400 dark:text-[#71767B]">next</span>
                <span className="mt-1 block text-[17px] font-semibold tracking-[-0.02em] text-slate-900 dark:text-slate-100 group-hover:text-sky-500 dark:group-hover:text-[#1D9BF0] transition-colors">
                  {newer.title}
                </span>
              </Link>
            )}
          </nav>
        )}
      </div>
    </main>
  );
}
