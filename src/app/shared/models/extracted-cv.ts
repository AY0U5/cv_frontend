import {CvProfile} from "./cv-profile";

export interface ExtractedCv {
  status : string,
  language : string,
  detected_language : string,
  cv_profile : CvProfile
  confidence_scores : {
    contact: number,
    experience: number,
    education : number,
    projects : number,
    skills : number
  },
  validation_issues : [
    {
      field : string,
      message : string,
      severity : string
    }
  ],
  duplicates_removed : {}
  sections_detected : [
    {
      summary : string,
      experience : string,
      education : string,
      skills : string
    }
  ],
  message :string
}
