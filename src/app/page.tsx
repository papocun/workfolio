import type { Metadata } from 'next';
import NameRotator from "@/components/NameRotator";
import DelhiStrip from "@/components/DelhiStrip";
import RicochetSlot from "@/components/ricochet/RicochetSlot";
import { HoverPreviewLink } from "@/components/ui/hover-preview-link";
import ChessPreviewThumb from "@/components/ChessPreviewThumb";
import ResumeButton from "@/components/ResumeButton";
import EmailContactLink from "@/components/EmailContactLink";
import LocationTag from "@/components/LocationTag";import ActivityTabs from "@/components/ActivityTabs";
import FeaturedProjects from "@/components/FeaturedProjects";
import SkillsSection from "@/components/SkillsSection";
import ExperienceTimeline from "@/components/ExperienceTimeline";
import { EXPERIENCES } from "@/data/experiences";
import { portfolioData } from "@/data/portfolioData";
import { CODING_PROFILE_CONFIGS } from "@/data/codingProfiles";
import { getActivityData, GITHUB_USERNAME } from "@/lib/activityServer";
import { SITE_DESCRIPTION } from "@/data/site";
import { proseMeasure, sectionHeading, sectionRule } from "@/components/layout";

export const metadata: Metadata = {
  title: "Divyanshu Tiwari",
  description:
    SITE_DESCRIPTION,
  alternates: {
    canonical: "https://datafolio.me/",
    types: {
      "text/markdown": "https://datafolio.me/llms.txt",
    },
  },
  openGraph: {
    title: "Divyanshu Tiwari",
    description:
      SITE_DESCRIPTION,
    url: "https://datafolio.me/",
    siteName: "Divyanshu Tiwari",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/favicon.png",
        width: 512,
        height: 512,
        alt: "Divyanshu Tiwari",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Divyanshu Tiwari",
    description:
      SITE_DESCRIPTION,
    creator: "@21dvy_t",
    images: ["/favicon.png"],
  },
};

export default async function HomePage() {
  // Runs during `next build`, so the activity heatmaps ship inside the static HTML.
  const activity = await getActivityData();

  return (
    <main className="site-shell pt-8 sm:pt-10 pb-12 sm:pb-16">
      <div className="home-hero">
      <div className="home-intro min-w-0">
      <DelhiStrip className="mb-6" />

      {/* Heading: the name rotates between English, Hindi and Japanese */}
      <h1 className="text-[32px] min-[360px]:text-[38px] min-[375px]:text-[42px] sm:text-[64px] font-semibold text-slate-900 dark:text-slate-100 leading-[1.08] tracking-[-0.06em] mb-7 lowercase">
        hi, i&rsquo;m{" "}
        <NameRotator className="text-sky-500 dark:text-[#1D9BF0]" />
      </h1>

      {/* Introduction */}
      <div id="about" className="scroll-mt-24 space-y-6 text-[16px] sm:text-[18px] text-slate-600 dark:text-slate-300 leading-[1.65]">
        <p className={`text-pretty ${proseMeasure}`}>
          i&rsquo;m a data engineer in delhi. i build pipelines that move data in batches and in real time, plus the
          monitoring that tells me when one breaks. this is my little corner of the internet, where i build things,
          debug them, and write down what i learn. away from the terminal, i&rsquo;m probably playing{" "}
          <HoverPreviewLink
            href="https://www.chess.com/member/papocun"
            title="papocun on Chess.com"
            domain="chess.com"
            image={<ChessPreviewThumb />}
            className="font-semibold text-slate-900 dark:text-slate-100 hover:text-sky-500 dark:hover:text-[#1D9BF0] transition-colors"
          >
            chess
          </HoverPreviewLink>
          , reading, watching anime or dreaming about the mountains.
        </p>

        {/* Location Row */}
        <LocationTag location="Delhi" className="pt-1.5" showTooltips={true} />
      </div>

      {/* Action Links & Resume Button */}
      <div className="flex flex-wrap items-center gap-3.5 sm:gap-6 pt-6 sm:pt-7 text-[14px] sm:text-[14.5px]">
        <EmailContactLink email={portfolioData.email} />

        {/* Sliding Pill Resume Action */}
        <ResumeButton href={portfolioData.socials.resumeUrl} />      </div>

      </div>

      {/* Computers only. */}
      <RicochetSlot />
      </div>

      {/* Top Divider for Activity Section */}
      <hr className={sectionRule} />

      {/* Activity Section */}
      <section className="w-full max-w-full min-w-0" aria-label="Activity">
        <h2 className={sectionHeading}>
          Activity
        </h2>

        <ActivityTabs githubUsername={GITHUB_USERNAME} leetcodeUsername={CODING_PROFILE_CONFIGS.leetcode.username} data={activity} />
      </section>

      {/* Top Divider for Projects Section */}
      <hr className={sectionRule} />

      {/* Featured Projects */}
      <FeaturedProjects />

      {/* Top Divider for Skills Section */}
      <hr className={sectionRule} />

      {/* Skills Section */}
      <SkillsSection />

      {/* Top Divider for Experience Section */}
      <hr className={sectionRule} />

      {/* Work Experience */}
      <section className="w-full max-w-full min-w-0" aria-label="Work Experience">
        <h2 className={sectionHeading}>
          Work Experience
        </h2>
        <ExperienceTimeline experiences={EXPERIENCES} />
      </section>
    </main>
  );
}
