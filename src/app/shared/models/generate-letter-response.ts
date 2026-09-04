export interface GenerateLetterResponse {
  status : string,
  generated_letter_id : string,
  ats_score : number,
  language : string,
  filename : string,
  download_url : string,
  expires_in : number
}
