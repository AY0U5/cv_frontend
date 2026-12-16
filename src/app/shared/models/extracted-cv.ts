import { CvProfile } from "./cv-profile";

export interface ValidationIssue {
  field: string;
  message: string;
  severity: string;
}

export interface ExtractionConfidenceScores {
  contact?: number;
  experience?: number;
  education?: number;
  projects?: number;
  skills?: number;
}

export interface ExtractedCv {
  status: string;
  language: string;
  detected_language?: string | null;
  cv_profile: CvProfile;
  confidence_scores: ExtractionConfidenceScores;
  validation_issues?: ValidationIssue[];
  duplicates_removed?: Record<string, number>;
  sections_detected?: string[];
  message?: string | null;
}
