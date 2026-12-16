import {CvProfile} from "./cv-profile";

export interface GenerateCv {
  cv_profile: CvProfile;
  job_description?: string;
  language?: string;
  reference?: string;
}
