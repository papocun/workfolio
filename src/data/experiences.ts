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
      'Worked on a platform that helps Shopify store owners understand how their business is doing.',
    narrative: [
      'Turning raw orders into useful numbers: Built a system that takes a store\'s raw data, cleans it and calculates 23 business metrics. It handles 50,000+ orders in about 14 seconds.',
      'Making it faster: Each metric used to load the same files again. Now the data is loaded once, kept in memory as 27 clean tables, and shared by every metric.',
      'Keeping data consistent: Set clear rules for what each table should look like, so every store\'s data follows the same format.',
      'Handling crashes safely: If the system stops halfway, it can recover, and half-finished results never get published.',
      'Checking the numbers: Wrote tests that catch wrong data and make sure a new change doesn\'t break a metric that already worked. They run both on my machine and in the cloud.',
      'Working with the business team: Helped turn what store owners need into clear scoring rules, including what to do when some data is missing.',
    ],
    technologies: ['AWS S3', 'Parquet', 'Medallion Architecture', 'ELT'],
  },
  {
    id: 'thinking-academy',
    company: 'The Thinking Academy',
    role: 'Analytics Intern',
    period: 'Feb 2026 – May 2026',
    isCurrent: false,
    summary:
      'Took reporting work that people did by hand and made it run on its own.',
    narrative: [
      'Less manual work: Automated reports that had to be made again and again, which cut the manual effort by over 40%.',
      'Dashboards people can read: Built 6+ Power BI dashboards, so the team could see the numbers in one place.',
      'Cleaner data: Set up automatic steps that clean the data, put it in the right format and check it for mistakes before it reaches a report.',
    ],
    technologies: ['Python', 'SQL', 'AWS', 'Power BI'],
  },
];
