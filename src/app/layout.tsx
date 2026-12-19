import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Navbar from "@/components/Navbar";
import SideRail from "@/components/SideRail";
import Footer from "@/components/Footer";
import GridBackground from "@/components/GridBackground";
import { ThemeProvider } from "@/components/ThemeProvider";
import { SoundProvider } from "@/components/SoundProvider";
import CustomCursor from "@/components/CustomCursor";
import { PostHogProvider } from "@/components/PostHogProvider";
import PageTransition from "@/components/PageTransition";
import { portfolioData } from "@/data/portfolioData";
import { SKILL_GROUPS } from "@/data/skills";
import { JOB_TITLE, SITE_DESCRIPTION, SITE_URL } from "@/data/site";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF9F6" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

const geistSans = localFont({
  src: [
    {
      path: "./fonts/geist-sans.woff2",
      weight: "100 900",
      style: "normal",
    },
    {
      path: "./fonts/geist-sans-italic.woff2",
      weight: "100 900",
      style: "italic",
    },
  ],
  variable: "--font-sans",
  display: "swap",
});

const geistMono = localFont({
  src: [
    {
      path: "./fonts/geist-mono.woff2",
      weight: "100 900",
      style: "normal",
    },
    {
      path: "./fonts/geist-mono-italic.woff2",
      weight: "100 900",
      style: "italic",
    },
  ],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://datafolio.me"),
  title: {
    default: "Divyanshu Tiwari",
    template: "%s | Divyanshu Tiwari",
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "Divyanshu Tiwari",
    "Data Engineer",
    "Data Pipelines",
    "ELT",
    "Data Modelling",
    "Data Quality",
    "Apache Airflow",
    "Snowflake",
    "dbt",
    "AWS",
    "Python",
    "SQL",
  ],
  authors: [{ name: "Divyanshu Tiwari", url: "https://datafolio.me" }],
  creator: "Divyanshu Tiwari",
  publisher: "Divyanshu Tiwari",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "https://datafolio.me/",
    types: {
      "text/markdown": "https://datafolio.me/llms.txt",
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://datafolio.me/",
    siteName: "Divyanshu Tiwari",
    title: "Divyanshu Tiwari",
    description: SITE_DESCRIPTION,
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
    description: SITE_DESCRIPTION,
    creator: "@21dvy_t",
    images: ["/favicon.png"],
  },
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: portfolioData.name,
  url: `${SITE_URL}/`,
  jobTitle: JOB_TITLE,
  description: SITE_DESCRIPTION,
  address: { "@type": "PostalAddress", addressCountry: "IN" },
  sameAs: [
    portfolioData.socials.github,
    portfolioData.socials.linkedin,
    portfolioData.socials.twitter,
    portfolioData.socials.leetcode,
    portfolioData.socials.dailysql,
    portfolioData.socials.stratascratch,
  ].filter(Boolean),
  // The skills listed in the Skills section.
  knowsAbout: SKILL_GROUPS.flatMap((g) => g.skills),
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: portfolioData.name,
  url: `${SITE_URL}/`,
  description: SITE_DESCRIPTION,
  inLanguage: "en",
  author: { "@id": `${SITE_URL}/#person` },
  publisher: { "@id": `${SITE_URL}/#person` },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <meta name="theme-color" content="#000000" id="meta-theme-color" />
        <link rel="icon" type="image/png" href="/favicon.png" />
        <link rel="apple-touch-icon" href="/favicon.png" />
        <link rel="alternate" type="text/markdown" href="https://datafolio.me/llms.txt" />
        <style
          dangerouslySetInnerHTML={{
            __html: `
              :root, html {
                background-color: #FAF9F6;
                color-scheme: light;
              }
              html.dark,
              html[data-theme="dark"] {
                background-color: #000000;
                color-scheme: dark;
              }
              html:not(.dark):not([data-theme="dark"]),
              html[data-theme="light"] {
                background-color: #FAF9F6;
                color-scheme: light;
              }
              body {
                background-color: inherit;
              }
              .no-theme-transition,
              .no-theme-transition *,
              .no-theme-transition *::before,
              .no-theme-transition *::after {
                transition: none !important;
              }
            `,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('theme') || localStorage.getItem('workfolio-theme');
                  var isLight = saved === 'light' || (!saved && window.matchMedia('(prefers-color-scheme: light)').matches);
                  var doc = document.documentElement;
                  doc.classList.add('no-theme-transition');
                  if (isLight) {
                    doc.classList.remove('dark');
                    doc.setAttribute('data-theme', 'light');
                    doc.style.colorScheme = 'light';
                    doc.style.backgroundColor = '#FAF9F6';
                  } else {
                    doc.classList.add('dark');
                    doc.setAttribute('data-theme', 'dark');
                    doc.style.colorScheme = 'dark';
                    doc.style.backgroundColor = '#000000';
                  }
                  var meta = document.getElementById('meta-theme-color');
                  if (meta) {
                    meta.setAttribute('content', isLight ? '#FAF9F6' : '#000000');
                  }
                } catch (e) {
                  var doc = document.documentElement;
                  var isLight = window.matchMedia('(prefers-color-scheme: light)').matches;
                  doc.classList.toggle('dark', !isLight);
                  doc.setAttribute('data-theme', isLight ? 'light' : 'dark');
                  doc.style.colorScheme = isLight ? 'light' : 'dark';
                  doc.style.backgroundColor = isLight ? '#FAF9F6' : '#000000';
                }
              })();
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-[#FAF9F6] dark:bg-[#000000] text-slate-800 dark:text-slate-100 selection:bg-sky-100 dark:selection:bg-[#1E2732] selection:text-sky-900 dark:selection:text-[#E7E9EA]">
        <PostHogProvider>
          <ThemeProvider>
            <SoundProvider>
              <GridBackground />
              <CustomCursor />
              <Navbar />
              <SideRail />
              <div className="flex-1 w-full max-w-full min-w-0 relative z-10 flex flex-col" role="none">
                <PageTransition>{children}</PageTransition>
              </div>
              <Footer />
            </SoundProvider>
          </ThemeProvider>
        </PostHogProvider>
      </body>
    </html>
  );
}
