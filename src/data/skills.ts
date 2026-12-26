/* ============================================================
   WORKFOLIO — Skills shown in the Skills section, by category.
   Plain data: SkillsSection adds the icons, llms.txt lists the names.
   ============================================================ */

export interface SkillGroup {
  category: string;
  skills: string[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  { category: 'Languages', skills: ['Python', 'SQL'] },
  {
    category: 'Data Engineering & AI',
    skills: ['PySpark', 'ETL / ELT', 'Data Pipelines', 'Data Modelling', 'Data Quality', 'LLM / RAG', 'Vector Databases'],
  },
  { category: 'Data Platform', skills: ['Snowflake', 'Amazon Redshift', 'Amazon S3', 'Amazon DynamoDB', 'AWS Lambda', 'AWS Glue'] },
  {
    category: 'Orchestration & Infrastructure',
    skills: ['Apache Airflow', 'Dagster', 'dbt', 'AWS', 'FastAPI', 'Docker', 'Git', 'GitHub', 'Linux'],
  },
];
