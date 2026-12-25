import Link from 'next/link';
import { formatPostDate, type WritingPost } from '@/data/writing';
import { readingMinutes } from '@/lib/writingServer';

/** Rows of posts: date on the left, title and description on the right. */
export default function PostList({ posts }: { posts: WritingPost[] }) {
  return (
    <ul className="divide-y divide-slate-200/80 dark:divide-[#2F3336]/60">
      {posts.map((post) => (
        <li key={post.slug}>
          <Link
            href={`/writing/${post.slug}/`}
            className="group grid grid-cols-1 sm:grid-cols-[112px_1fr_auto] gap-x-8gap-y-1.5 py-5 sm:py-6 [li:first-child>&]:pt-0 [li:last-child>&]:pb-0 focus-visible:outline-none"
          >
            <time
              dateTime={post.date}
              className="pt-0.5 text-[12.5px] sm:text-[13px] font-mono tabular-nums text-slate-500 dark:text-[#71767B]"
            >
              {formatPostDate(post.date)}
            </time>
            <span className="min-w-0">
              <span className="flex items-baseline gap-2">
                <span className="text-[16px] sm:text-[17px] font-semibold tracking-[-0.02em] text-slate-900 dark:text-slate-100 group-hover:text-sky-500 dark:group-hover:text-[#1D9BF0] group-focus-visible:text-sky-500 dark:group-focus-visible:text-[#1D9BF0] transition-colors text-balance">
                  {post.title}
                </span>
                {post.draft && (
                  <span className="shrink-0 rounded-full border border-amber-300/70 dark:border-amber-700/60 px-1.5 text-[10.5px] font-mono uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    draft
                  </span>
                )}
              </span>
              <span className="mt-2 block text-[14px] sm:text-[15px] leading-[1.6] text-slate-600 dark:text-slate-400 text-pretty">
                {post.description}
              </span>
            </span>
            {/* Right edge from sm, where dates sit in the experience rows. */}
            <span className="pt-0.5 text-[12.5px] font-mono tabular-nums text-slate-400 dark:text-[#71767B]">
              {readingMinutes(post.slug)} min read
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
