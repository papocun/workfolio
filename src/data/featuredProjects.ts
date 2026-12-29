/* ============================================================
   WORKFOLIO — Projects shown in the homepage Projects list.
   Plain data: FeaturedProjects renders it, llms.txt lists it.
   ============================================================ */

export interface FeaturedRepo {
  name: string;
  /** About two lines on the project card. */
  subtitle: string;
  description: string;
  tags: string[];
  url: string;
  liveUrl?: string;
  /** 16:9 image in public/images/projects/; the name shows until one is set. */
  banner?: string;
}

export const FEATURED_REPOS: FeaturedRepo[] = [
  {
    name: 'PolarOps',
    subtitle: 'Watches cold-chain shipments for temperature breaches and delivery risks, then recommends what to do next.',
    description:
      'AI cold-chain intelligence. Ingests and validates shipment telemetry in SQL Server, detects temperature breaches and delivery risks, and uses a LangGraph agent with Gemini and Pinecone RAG to generate evidence-backed recommendations through a Next.js operations dashboard.',
    tags: ['Python', 'SQL Server', 'LangGraph', 'Gemini', 'Pinecone', 'RAG', 'FastAPI', 'Next.js', 'Docker'],
    banner: '/images/projects/polarops.webp',
    url: 'https://github.com/papocun/PolarOps',
    liveUrl: 'https://polarops-beryl.vercel.app/',
  },
  {
    name: 'Self_healing_data_pipeline',
    subtitle: 'Sentiment ETL for Yelp reviews that checkpoints every batch, retries on failure and quarantines bad records.',
    description:
      'Self-healing ETL for large-scale review sentiment. Streams Yelp reviews in batches, classifies them with a local LLM, checkpoints every batch, retries with backoff and quarantines bad records.',
    tags: ['Python', 'Airflow', 'Ollama', 'FastAPI', 'Parquet', 'Next.js'],
    banner: '/images/projects/self-healing-pipeline.webp',
    url: 'https://github.com/papocun/Self_healing_data_pipeline',
  },
  {
    name: 'Realtime_analytics_pipeline',
    subtitle: 'Streams music events through Kafka, Airflow, Snowflake and dbt into a live analytics dashboard.',
    description:
      'End-to-end realtime music analytics. Kafka events land in a MinIO lake, Airflow loads Snowflake, and dbt builds tested Bronze, Silver and Gold layers behind a live dashboard.',
    tags: ['Kafka', 'MinIO', 'Airflow', 'Snowflake', 'dbt'],
    banner: '/images/projects/realtime-analytics.webp',
    url: 'https://github.com/papocun/Realtime_analytics_pipeline',
    liveUrl: 'https://realtime-analytics-pipeline.vercel.app/',
  },
  {
    name: 'Inventory-supply-chain-optimization',
    subtitle: 'Turns transaction history into reorder signals, so inventory teams know what to restock and when.',
    description:
      'Decision-support engine for inventory teams. SQL ABC/Pareto analysis, safety stock, reorder point and EOQ turn transaction history into Healthy, Warning and Critical replenishment signals in a Streamlit dashboard.',
    tags: ['Python', 'MySQL', 'Pandas', 'Plotly', 'Streamlit'],
    banner: '/images/projects/inventory-optimization.webp',
    url: 'https://github.com/papocun/Inventory-supply-chain-optimization',
  },
];
