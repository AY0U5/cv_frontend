import {CvProfile} from "./cv-profile";

export interface GenerateLetter {
  cv_profile: CvProfile;
  job_description: string;
  language?: string;
  recipient_name?: string;
  company_address?: string
}
