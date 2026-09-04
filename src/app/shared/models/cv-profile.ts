export interface CvProfile {
  name : string ,
  email: string,
  phone: string,
  linkedin: string,
  github: string ,
  portfolio : string ,
  address : string,
  nationality : string ,
  professional_summary: string,
  education: [
    {
      institution : string ,
      degree: string,
      field: string,
      start_date : Date ,
      end_date : Date ,
      gpa : number ,
      location: string
    }] ,
  experience : [
        {
          company : string ,
          position: string ,
          period : string,
          location :string ,
          description:string ,
          achievements: Array<string>,
          technologies : Array<string>
        }] ,
  projects: [],
  skills : Array<string> ,
  languages: [ { language: string ,  level : string } ] ,
  certifications : [] ,
  interests: Array<string> ,
  personal_qualities : Array<string>
}
