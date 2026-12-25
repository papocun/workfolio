/* ============================================================
   WORKFOLIO — Projects shown in the homepage Projects list.
   Plain data: FeaturedProjects renders it, llms.txt lists it.
   ============================================================ */

export interface FeaturedRepo {
  name: string;
  description: string;
  tags: string[];
  url: string;
  liveUrl?: string;
}

export const FEATURED_REPOS: FeaturedRepo[] = [
  {
    name: 'PolarOps',
    description:
      'AI cold-chain intelligence. Ingests and validates shipment telemetry in SQL Server, detects temperature breaches and delivery risks, and uses a LangGraph agent with Gemini and Pinecone RAG to generate evidence-backed recommendations through a Next.js operations dashboard.',
    tags: ['Python', 'SQL Server', 'LangGraph', 'Gemini', 'Pinecone', 'RAG', 'FastAPI', 'Next.js', 'Docker'],
    url: 'https://github.com/papocun/PolarOps',
  },
  {
    name: 'Self_healing_data_pipeline',
    description:
      'Self-healing ETL for large-scale review sentiment. Streams Yelp reviews in batches, classifies them with a local LLM, checkpoints every batch, retries with backoff and quarantines bad records.',
    tags: ['Python', 'Airflow', 'Ollama', 'FastAPI', 'Parquet', 'Next.js'],
    url: 'https://github.com/papocun/Self_healing_data_pipeline',
  },
  {
    name: 'Realtime_analytics_pipeline',
    description:
      'End-to-end realtime music analytics. Kafka events land in a MinIO lake, Airflow loads Snowflake, and dbt builds tested Bronze, Silver and Gold layers behind a live dashboard.',
    tags: ['Kafka', 'MinIO', 'Airflow', 'Snowflake', 'dbt'],
    url: 'https://github.com/papocun/Realtime_analytics_pipeline',
    liveUrl: 'https://realtime-analytics-pipeline.vercel.app/',
  },
  {
    name: 'Inventory-supply-chain-optimization',
    description:
      'Decision-support engine for inventory teams. SQL ABC/Pareto analysis, safety stock, reorder point and EOQ turn transaction history into Healthy, Warning and Critical replenishment signals in a Streamlit dashboard.',
    tags: ['Python', 'MySQL', 'Pandas', 'Plotly', 'Streamlit'],
    url: 'https://github.com/papocun/Inventory-supply-chain-optimization',
  },
  {
    name: 'Customer-Segmentation-Project',
    description:
      'End-to-end ML customer segmentation. KMeans splits customers into High-Value and Budget personas, served through a FastAPI endpoint and Streamlit dashboard, containerized with Docker and deployed on AWS EC2.',
    tags: ['Scikit-learn', 'FastAPI', 'Streamlit', 'MongoDB', 'Docker', 'AWS'],
    url: 'https://github.com/papocun/Customer-Segmentation-Project',
    liveUrl: 'http://16.171.71.103/',
  },
  {
    name: 'My-Desk-Kitty',
    description:
      'An animated pixel-art cat that lives on your desktop. It follows the cursor, reacts to clicks and keystrokes, and runs from the system tray.',
    tags: ['Python', 'PySide6', 'PyInput'],
    url: 'https://github.com/papocun/My-Desk-Kitty',
  },
];
