import type { Metadata } from 'next';
import { HoverPreviewLink } from '@/components/ui/hover-preview-link';
import ChessPreviewThumb from '@/components/ChessPreviewThumb';
import ExperienceList from '@/components/about/ExperienceList';
import { ABOUT_EXPERIENCES } from '@/data/about';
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
          I&rsquo;m a Data Engineer based in Delhi, India, with 7 months of hands-on industry experience, building reliable data
          pipelines, cloud infrastructure and AI-powered systems. I&rsquo;m particularly interested in how data moves,
          how systems scale, and how they recover when things go wrong.
        </p>
        <p>
          My work spans batch and streaming data pipelines, distributed data processing, AWS infrastructure and
          AI-integrated workflows. I primarily work with Python, SQL, AWS, Kafka, Airflow, Snowflake and dbt, with a
          growing interest in agentic AI systems, intelligent automation and fault-tolerant architectures.
        </p>
        <p>
          I enjoy understanding systems from first principles, questioning engineering decisions and building software
          that&rsquo;s reliable, observable and easy to maintain. Outside engineering, I play competitive{' '}
          <HoverPreviewLink
            href="https://www.chess.com/member/papocun"
            title="papocun on Chess.com"
            domain="chess.com"
            image={<ChessPreviewThumb />}
            className="text-slate-900 dark:text-slate-100 underline decoration-slate-300 dark:decoration-slate-600 underline-offset-4 hover:text-sky-500 dark:hover:text-[#1D9BF0] transition-colors"
          >
            chess
          </HoverPreviewLink>{' '}
          (2000+ rated), explore new technologies and enjoy spending time in the mountains.
        </p>
      </div>

      <hr className={sectionRule} />

      <section aria-labelledby="about-experience">
        <h2 id="about-experience" className={sectionHeading}>
          Work Experience
        </h2>
        <ExperienceList experiences={ABOUT_EXPERIENCES} />
      </section>

    </main>
  );
}
