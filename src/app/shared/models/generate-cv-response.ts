export interface GenerateCvResponse {
  status: string;
  generated_cv_id: string;
  ats_score: number | null;
  language: string;
  filename: string;
  download_url: string;
  expires_in: number;
  reference?: string;
  version?: number;
  additional_skills?: string[];
  ats_optimization?: unknown;
  layout?: unknown;
}
