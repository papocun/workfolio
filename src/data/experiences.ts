import type { TimelineExperienceItem } from '@/components/ExperienceTimeline';

/** Work experience shown on the home and experience pages. */
export const EXPERIENCES: TimelineExperienceItem[] = [
  {
    id: 'zeitster',
    company: 'Zeitstone AI',
    role: 'Data Engineer Intern',
    period: 'Aug 2026 – Dec 2026',
    location: 'Remote',
    isCurrent: false,
    summary:
      'Worked on the data infrastructure of an e-commerce intelligence platform, building scalable ELT pipelines that transform raw Shopify merchant data into reliable business insights.',
    narrative: [
      'Scalable data pipelines: Built a Shopify ELT pipeline on AWS S3 using Medallion architecture, processing 50,000+ orders in approximately 14 seconds and supporting 23 business KPIs.',
      'Performance optimisation: Implemented an in-memory Shared Silver architecture across 27 typed tables, eliminating repeated Parquet reads during KPI computation and reducing unnecessary I/O operations.',
      'Data modelling and transformation: Developed reusable transformations, typed schemas and data contracts to maintain consistency across merchant datasets and downstream scoring workflows.',
      'Pipeline reliability and recovery: Implemented atomic Parquet publishing, version integrity checks and crash recovery mechanisms to prevent incomplete outputs and maintain data integrity.',
      'Data quality and testing: Validated pipeline behaviour through regression tests, data quality checks and KPI dependency tests across local and AWS S3 environments.',
      'Business and engineering collaboration: Worked with business and engineering teams to translate merchant requirements into scoring methodologies, decision thresholds and fallback mechanisms.',
    ],
    technologies: ['Python', 'AWS S3', 'ELT', 'Apache Parquet', 'Medallion Architecture', 'Data Modelling', 'Data Quality'],
  },
  {
    id: 'thinking-academy',
    company: 'The Thinking Academy',
    role: 'Analytics Intern',
    period: 'Feb 2026 – May 2026',
    isCurrent: false,
    summary:
      'Built automated data workflows, analytics pipelines and reporting systems using Python, SQL and AWS.',
    narrative: [
      'Automated recurring data workflows, reducing manual reporting effort by over 40%.',
      'Developed six or more Power BI dashboards using PostHog data.',
      'Automated data cleaning, transformation and validation across business datasets.',
    ],
    technologies: ['Python', 'SQL', 'AWS', 'Power BI', 'PostHog'],
  },
];
