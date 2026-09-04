export interface GenerateCvResponse {
  status : string,
  generated_cv_id : string,
  ats_score : number,
  language : string,
  filename : string,
  download_url : string,
  expires_in : number
}
