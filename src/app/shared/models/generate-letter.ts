import { CvProfile } from './cv-profile';

export interface GenerateLetter {
  cv_profile: CvProfile;
  job_description: string;
  language?: string;
  company_name?: string;
  position?: string;
  location?: string;
  recipient_name?: string;
  company_address?: string;
  tone?: 'professional' | 'enthusiastic' | 'concise' | 'formal' | string;
  length?: 'short' | 'standard' | 'detailed' | string;
  custom_instructions?: string;
  reference?: string;
}
