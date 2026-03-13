
export interface SitemapEntry {
  loc: string;
  lastmod?: string;
}

export interface AnalysisOpportunity {
  title: string;
  type: 'NEW_TOPIC' | 'CONTENT_IMPROVEMENT' | 'SEO_GAP' | 'COPY_OPTIMIZATION' | 'SUGGESTED_FEATURE' | 'REPURPOSING_CONTENT';
  relevance_score: number; // 1-10
  reasoning: string;
  email_subject: string;
  email_body: string;
  original_url?: string;
}

export interface AnalysisResult {
  company_name?: string;
  main_url?: string;
  niche: string;
  target_audience: string;
  audit_summary: string;
  opportunities: AnalysisOpportunity[];
  total_urls_found?: number;     // Total valid URLs found on site
  analyzed_urls_count?: number;  // Number of URLs actually sent to AI (limited)
}

export enum AppState {
  IDLE = 'IDLE',
  FETCHING_SITEMAP = 'FETCHING_SITEMAP',
  ANALYZING_CONTENT = 'ANALYZING_CONTENT',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export interface ProcessingLog {
  message: string;
  timestamp: number;
}
