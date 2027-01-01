import type { Metadata } from 'next';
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
import { sectionHeading, sectionRule } from "@/components/layout";

export const metadata: Metadata = {
  title: "Divyanshu Tiwari",
  description:
    SITE_DESCRIPTION,
  verification: { google: "T4_gNwEMmkNoRMKk5G4RuDGLYiZDnaD3OgrVRa30sWo" },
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

const introLink =
  "text-slate-900 dark:text-slate-100 underline decoration-slate-300 dark:decoration-slate-600 underline-offset-4 hover:text-sky-500 dark:hover:text-[#1D9BF0] transition-colors";

export default async function HomePage() {
  // Runs during `next build`, so the activity heatmaps ship inside the static HTML.
  const activity = await getActivityData();

  return (
    <main className="site-shell pt-10 sm:pt-16 pb-16 sm:pb-24">
      <div className="home-hero">
      <div className="home-intro min-w-0">
      <DelhiStrip className="mb-6" />

      {/* Heading: three lines of one size on desktop, wrapping naturally below that */}
      <h1 className="hero-title font-extrabold text-slate-900 dark:text-slate-100 mb-5 lowercase">
        <span className="block">
          hi, i&rsquo;m{" "}
          <span className="text-sky-500 dark:text-[#1D9BF0]">divyanshu</span>.
        </span>{" "}
        <span className="block">
          i build data systems and share <br className="hidden lg:inline" />
          what i learn along the way.
        </span>
      </h1>

      {/* Introduction */}
      <div id="about" className="hero-lead scroll-mt-24 text-slate-600 dark:text-slate-300">
        <p>
          i&rsquo;m a data engineer in delhi. i build pipelines that move data in batches and in real time, plus the
          monitoring that tells me when one breaks. this is my little corner of the internet, where i build things,
          debug them, and write down what i learn. away from the terminal, i&rsquo;m probably playing{" "}
          <HoverPreviewLink
            href="https://www.chess.com/member/papocun"
            title="papocun on Chess.com"
            domain="chess.com"
            image={<ChessPreviewThumb />}
            className={introLink}
          >
            chess
          </HoverPreviewLink>
          , reading, watching anime or dreaming about the mountains.
        </p>

        {/* Location Row */}
        <LocationTag location="Delhi" className="mt-5 pt-1.5" showTooltips={true} />
      </div>

      {/* Action Links & Resume Button */}
      <div className="flex flex-wrap items-center gap-3.5 sm:gap-5 pt-5 text-[14px] sm:text-[16px]">
        <EmailContactLink email={portfolioData.email} />

        {/* Sliding Pill Resume Action */}
        <ResumeButton />      </div>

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
