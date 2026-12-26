import type { TimelineExperienceItem } from '@/components/ExperienceTimeline';

/** Work experience shown on the home and about pages. */
export const EXPERIENCES: TimelineExperienceItem[] = [
  {
    id: 'zeitster',
    company: 'Zeitstone AI',
    role: 'Data Engineer Intern',
    period: 'Aug 2026 – Dec 2026',
    location: 'Remote',
    isCurrent: false,
    summary:
      'Turned raw Shopify orders into clear decisions: what is working, what is breaking, and what to do next.',
    narrative: [
      'Zeitster DaaS: Built the Zeitster Decision-as-a-Service architecture, taking its KPIs from 0 to 1.',
      'Turning raw orders into useful numbers: Built a system that takes a store\'s raw data, cleans it and calculates 23 business metrics. It handles 50,000+ orders in about 14 seconds.',
      'Making it faster: Each metric used to load the same files again. Now the data is loaded once, kept in memory as 27 clean tables, and shared by every metric.',
      'Keeping data consistent: Set clear rules for what each table should look like, so every store\'s data follows the same format.',
      'Handling crashes safely: If the system stops halfway, it can recover, and half-finished results never get published.',
      'Checking the numbers: Wrote tests that catch wrong data and make sure a new change doesn\'t break a metric that already worked. They run both on my machine and in the cloud.',
      'Working with the business team: Helped turn what store owners need into clear scoring rules, including what to do when some data is missing.',
    ],
    technologies: ['AWS S3', 'AWS Lambda', 'Amazon DynamoDB', 'Parquet', 'Medallion Architecture', 'ELT'],
  },
];
