import type { Metadata } from 'next';
import { HoverPreviewLink } from '@/components/ui/hover-preview-link';
import ChessPreviewThumb from '@/components/ChessPreviewThumb';
import ExperienceList from '@/components/about/ExperienceList';
import { EXPERIENCES } from '@/data/experiences';
import { SITE_URL } from '@/data/site';
import PageHeading from '@/components/PageHeading';
import { proseColumns, proseMeasure, sectionHeading, sectionRule } from '@/components/layout';

const DESCRIPTION =
  'About Divyanshu Tiwari: a data engineer building reliable data pipelines, cloud infrastructure and AI-powered systems.';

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

      <div className={`${proseColumns} text-[16px] sm:text-[18px] leading-[1.7] text-slate-600 dark:text-slate-300 text-pretty`}>
        <p className={`${proseMeasure} xl:col-span-2`}>
          hi, i&rsquo;m divyanshu. i study electronics, but i spend most of my time with data.{' '}
          at work, i pull data from different places and get it to where people can use it. some of it comes in one
          big load. some of it arrives live, one event at a time.
        </p>
        <p>
          when it works, nobody notices. when it breaks, a number somewhere is wrong, and someone may be making a
          decision with it.{' '}
          so i also built the monitoring and logging that tell us when something goes wrong. that&rsquo;s the part i
          enjoy most: finding where it broke, why it broke, and how to stop it from happening again.
        </p>
        <p>
          i like to understand things from the very beginning. if i can&rsquo;t explain something in simple words, i
          probably haven&rsquo;t understood it yet. this site is where i practise that. i build things, try out ideas,
          and write down what i learn.
        </p>
        <p className={`${proseMeasure} xl:col-span-2`}>
          outside work, i play a lot of{' '}
          <HoverPreviewLink
            href="https://www.chess.com/member/papocun"
            title="papocun on Chess.com"
            domain="chess.com"
            image={<ChessPreviewThumb />}
            className="text-slate-900 dark:text-slate-100 underline decoration-slate-300 dark:decoration-slate-600 underline-offset-4 hover:text-sky-500 dark:hover:text-[#1D9BF0] transition-colors"
          >
            chess
          </HoverPreviewLink>.{' '}
          i&rsquo;m rated 2000+, and i still lose games to one careless move. i also read, watch anime, and head for
          the mountains when i can.{' '}
          if you like talking about data, chess or anime, say hi.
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
