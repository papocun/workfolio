/** Content for the /about page. */

export interface AboutExperience {
  id: string;
  company: string;
  role: string;
  period: string;
  summary: string;
  details: string[];
}

export const ABOUT_EXPERIENCES: AboutExperience[] = [
  {
    id: 'zeitstone',
    company: 'Zeitstone AI',
    role: 'Data Engineering Intern',
    period: 'Aug 2026 – Dec 2026',
    summary:
      'Worked on data processing pipelines, scoring systems, KPI computation and data validation workflows for AI-driven applications.',
    details: [
      'Developed scoring methodologies and implemented data transformation and computation workflows using Python and SQL.',
      'Worked on feature mapping, business logic, missing-data handling and score validation.',
      'Contributed to data reliability through structured validation and edge-case handling.',
    ],
  },
  {
    id: 'thinking-academy',
    company: 'The Thinking Academy',
    role: 'Analytics Intern',
    period: 'Feb 2026 – May 2026',
    summary:
      'Built automated data workflows, analytics pipelines and reporting systems using Python, SQL and AWS.',
    details: [
      'Automated recurring data workflows, reducing manual reporting effort by over 40%.',
      'Developed six or more Power BI dashboards using PostHog data.',
      'Automated data cleaning, transformation and validation across business datasets.',
    ],
  },
];
