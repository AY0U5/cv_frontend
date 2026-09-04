export interface SearchJob {
  context?: any;
  sources?: string[];
  page?: number;
  page_size?: number;
  sort?: string;
  max_age_days?: number;
  min_freshness?: string
}
