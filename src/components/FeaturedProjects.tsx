import { SquareArrowOutUpRight } from '@keyline-icons/react';
import { GithubIcon } from '@/components/BrandIcons';
import { sectionHeading } from '@/components/layout';
import { FEATURED_REPOS } from '@/data/featuredProjects';
import { getAssetPath } from '@/lib/assetPath';

const pillCls =
  'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200/90 dark:border-[#2F3336] bg-white dark:bg-[#16181C] px-3 text-[12.5px] font-medium text-slate-700 dark:text-slate-200 shadow-2xs transition-colors hover:border-[#1D9BF0]/60 hover:text-slate-950 dark:hover:text-white';

export default function FeaturedProjects() {
  return (
    <section className="w-full max-w-full min-w-0" aria-label="Projects">
      <h2 className={sectionHeading}>
        Projects
      </h2>

      <ul className="flex snap-x snap-mandatory gap-5 sm:gap-8 overflow-x-auto pb-4 [scrollbar-width:thin]">
        {FEATURED_REPOS.map((repo) => (
          <li key={repo.name} className="w-[85%] shrink-0 snap-start md:w-[calc(50%-1rem)]">
            {/* The frame around the banner; the title and links sit under it. */}
            <div className="rounded-2xl border border-slate-200/90 dark:border-[#2F3336] bg-slate-100/70 dark:bg-[#16181C] p-3 sm:p-5">
              <div className="flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-white dark:bg-[#0F1114]">
                {repo.banner ? (
                  // Static export: next/image would ship unoptimised anyway.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={getAssetPath(repo.banner)} alt="" loading="lazy" className="size-full object-cover" />
                ) : (
                  <span className="px-4 text-center text-[20px] sm:text-[24px] font-semibold tracking-[-0.04em] text-slate-900 dark:text-slate-100 break-words">
                    {repo.name.replace(/[-_]/g, ' ')}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <h3 className="min-w-0 truncate text-[15px] sm:text-[16px] font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {repo.name}
              </h3>
              <div className="flex shrink-0 items-center gap-2">
                {repo.liveUrl && (
                  <a href={repo.liveUrl} target="_blank" rel="noopener noreferrer" className={pillCls} aria-label={`${repo.name} live site`}>
                    <SquareArrowOutUpRight size={14} strokeWidth={1.75} aria-hidden="true" /> Live
                  </a>
                )}
                <a href={repo.url} target="_blank" rel="noopener noreferrer" className={pillCls} aria-label={`${repo.name} on GitHub`}>
                  <GithubIcon size={14} aria-hidden="true" /> GitHub
                </a>
              </div>
            </div>
            <p className="mt-1.5 text-[14px] sm:text-[15px] leading-[1.6] text-slate-600 dark:text-slate-300 text-pretty">{repo.subtitle}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
