import type { Metadata } from 'next';
import { SHARE_IMAGE, SITE_URL } from '@/data/site';

const DESCRIPTION = 'Divyanshu Tiwari\'s resume.';

export const metadata: Metadata = {
  title: 'Resume',
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/resume/` },
  openGraph: {
    title: 'Resume · Divyanshu Tiwari',
    description: DESCRIPTION,
    url: `${SITE_URL}/resume/`,
    type: 'website',
    images: [SHARE_IMAGE],
  },
  twitter: { title: 'Resume · Divyanshu Tiwari', description: DESCRIPTION },
  robots: {
    index: false,
    follow: true,
  },
};

export default function ResumeLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
