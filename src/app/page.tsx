import type { Metadata } from 'next';
import NameRotator from "@/components/NameRotator";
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
    <main className="w-full max-w-[680px] mx-auto px-4 sm:px-6 pt-10 sm:pt-16 pb-16 sm:pb-20 min-w-0">
      {/* Heading: the name rotates between English, Hindi and Japanese */}
      <h1 className="text-[32px] min-[360px]:text-[38px] min-[375px]:text-[42px] sm:text-[64px] font-semibold text-slate-900 dark:text-slate-100 leading-[1.08] tracking-[-0.06em] mb-5 lowercase">
        hi, i&rsquo;m{" "}
        <NameRotator className="text-sky-500 dark:text-[#1D9BF0]" />
      </h1>

      {/* Introduction */}
      <div id="about" className="scroll-mt-24 space-y-6 text-[16px] sm:text-[18px] text-slate-600 dark:text-slate-300 leading-[1.65]">
        <p className="text-pretty max-w-[60ch]">
          i&rsquo;m a data engineer based in delhi, india, interested in how data moves, how systems scale, and what
          happens when things break. this is my little corner of the internet, where i build things,
          experiment with ideas and document what i learn. away from the terminal, you&rsquo;ll probably find me playing{" "}
          <HoverPreviewLink
            href="https://www.chess.com/member/papocun"
            title="papocun on Chess.com"
            domain="chess.com"
            image={<ChessPreviewThumb />}
            className="font-semibold text-slate-900 dark:text-slate-100 hover:text-sky-500 dark:hover:text-[#1D9BF0] transition-colors"
          >
            chess
          </HoverPreviewLink>
          , reading books or dreaming about the mountains.
        </p>

        {/* Location Row */}
        <LocationTag location="Delhi" className="pt-1.5" showTooltips={true} />
      </div>

      {/* Action Links & Resume Button */}
      <div className="flex flex-wrap items-center gap-3.5 sm:gap-6 pt-5 sm:pt-8 mt-2 text-[14px] sm:text-[14.5px]">
        <EmailContactLink email={portfolioData.email} />

        {/* Sliding Pill Resume Action */}
        <ResumeButton href={portfolioData.socials.resumeUrl} />      </div>

      {/* Top Divider for Activity Section */}
      <hr className="border-t border-slate-200/80 dark:border-[#2F3336]/60 my-10 sm:my-12" />

      {/* Activity Section */}
      <section className="w-full max-w-full min-w-0" aria-label="Activity">
        <h2 className="text-[22px] sm:text-[24px] font-semibold leading-8 text-slate-900 dark:text-slate-100 tracking-[-0.04em] mb-3.5 sm:mb-4">
          Activity
        </h2>

        <ActivityTabs githubUsername={GITHUB_USERNAME} leetcodeUsername={CODING_PROFILE_CONFIGS.leetcode.username} data={activity} />
      </section>

      {/* Top Divider for Projects Section */}
      <hr className="border-t border-slate-200/80 dark:border-[#2F3336]/60 my-10 sm:my-12" />

      {/* Featured Projects */}
      <FeaturedProjects />

      {/* Top Divider for Skills Section */}
      <hr className="border-t border-slate-200/80 dark:border-[#2F3336]/60 my-10 sm:my-12" />

      {/* Skills Section */}
      <SkillsSection />

      {/* Top Divider for Experience Section */}
      <hr className="border-t border-slate-200/80 dark:border-[#2F3336]/60 my-10 sm:my-12" />

      {/* Work Experience */}
      <section className="w-full max-w-full min-w-0" aria-label="Work Experience">
        <h2 className="text-[22px] sm:text-[24px] font-semibold leading-8 text-slate-900 dark:text-slate-100 tracking-[-0.04em] mb-2 sm:mb-3">
          Work Experience
        </h2>
        <ExperienceTimeline experiences={EXPERIENCES} />
      </section>
    </main>
  );
}
