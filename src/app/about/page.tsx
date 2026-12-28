import type { Metadata } from 'next';
import { HoverPreviewLink } from '@/components/ui/hover-preview-link';
import ChessPreviewThumb from '@/components/ChessPreviewThumb';
import ExperienceList from '@/components/about/ExperienceList';
import { EXPERIENCES } from '@/data/experiences';
import { SITE_URL } from '@/data/site';
import PageHeading from '@/components/PageHeading';
import { sectionHeading, sectionRule } from '@/components/layout';

const DESCRIPTION =
  'About Divyanshu Tiwari: a data engineer building reliable ETL/ELT data pipelines, cloud infrastructure and AI-powered systems.';

export const metadata: Metadata = {
  title: 'About',
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/about/` },
  openGraph: {
    title: 'About · Divyanshu Tiwari',
    description: DESCRIPTION,
    url: `${SITE_URL}/about/`,
    type: 'profile',
  },
  twitter: { title: 'About · Divyanshu Tiwari', description: DESCRIPTION },
};


export default function AboutPage() {
  return (
    <main className="site-shell pt-10 sm:pt-16 pb-12 sm:pb-16">
      <PageHeading className="text-[32px] min-[360px]:text-[38px] sm:text-[56px] font-semibold text-slate-900 dark:text-slate-100 leading-[1.08] tracking-[-0.06em] mb-6 sm:mb-8">
        <span className="text-slate-400 dark:text-slate-500">$</span>whoami?
      </PageHeading>

      <div className={`max-w-[60ch] lg:max-w-[76ch] xl:max-w-none xl:columns-2 xl:gap-x-16 [&>p]:mb-4 [&>p]:break-inside-avoid text-[16px] sm:text-[18px] leading-[1.7] text-slate-600 dark:text-slate-300 text-pretty`}>
        <p>
          hi, i&rsquo;m divyanshu.
        </p>
        <p>
          i like finding out how things work. usually that means opening ten tabs, building a small version of the thing,
          breaking it, and forgetting to eat until it works. then something else catches my eye and i start again.
        </p>
        <p>
          i try a lot of things. some stick, some last a weekend. i&rsquo;m fine with both.
        </p>
        <p>
          anime. my favourite character is yami sukehiro from black clover. he&rsquo;s loud, he&rsquo;s blunt, and he runs a
          squad of people nobody else wanted. his whole teaching method is telling them to surpass their limits, right
          now. i&rsquo;ve borrowed that. when something looks too hard for me, there&rsquo;s a small yami in my head who is not
          interested in my excuses.
        </p>
        <p>
          chess. i&rsquo;m rated 2000+ on{' '}
          <HoverPreviewLink
            href="https://www.chess.com/member/papocun"
            title="papocun on Chess.com"
            domain="chess.com"
            image={<ChessPreviewThumb />}
            className="text-slate-900 dark:text-slate-100 underline decoration-slate-300 dark:decoration-slate-600 underline-offset-4 hover:text-sky-500 dark:hover:text-[#1D9BF0] transition-colors"
          >
            chess.com
          </HoverPreviewLink>,
          and i still lose games to one careless move. yami would have something to say about that too.
        </p>
        <p>
          books. thinking, fast and slow explained my chess losses better than any chess book. the fast part of my brain
          falls in love with a move, and the slow part turns up after i&rsquo;ve played it.
        </p>
        <p>
          psycho-cybernetics is about the picture you carry of yourself, and how you rarely go further than that picture
          allows. so i try to keep mine slightly unreasonable.
        </p>
        <p>
          the rest. there&rsquo;s nearly always music on. and when i&rsquo;ve had enough of screens, i head for the mountains.
        </p>
        <p>
          i also work with data. i get it from where it&rsquo;s created to where people can use it, and fix it when it
          breaks on the way.
        </p>
        <p>
          this site is where i keep what i build, read, and figure out. if you want to talk about chess, books, or why
          yami is the best captain, say hi.
        </p>
        <p>
          surpass your limits. right here, right now.
        </p>
      </div>

      <hr className={sectionRule} />

      <section aria-labelledby="about-experience">
        <h2 id="about-experience" className={sectionHeading}>
          Work Experience
        </h2>
        <ExperienceList experiences={EXPERIENCES} />
      </section>

    </main>
  );
}
