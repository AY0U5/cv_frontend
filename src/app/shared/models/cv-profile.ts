export interface CvEducation {
  institution?: string;
  degree?: string;
  field?: string;
  start_date?: string;
  end_date?: string;
  gpa?: string | number | null;
  location?: string;
}

export interface CvExperience {
  company?: string;
  position?: string;
  period?: string;
  location?: string;
  description?: string;
  achievements?: string[];
  technologies?: string[];
}

export interface CvProject {
  title?: string;
  description?: string;
  technologies?: string[];
  github?: string;
  demo?: string;
}

export interface CvLanguage {
  language?: string;
  level?: string;
}

export interface CvCertification {
  name?: string;
  issuer?: string;
  year?: number | string | null;
}

export interface SkillCategory {
  category: string;
  skills: string[];
}

export interface CvProfile {
  name?: string;
  email?: string;
  phone?: string;
  linkedin?: string;
  github?: string;
  portfolio?: string;
  address?: string;
  nationality?: string;
  professional_summary?: string;
  education: CvEducation[];
  experience: CvExperience[];
  projects: CvProject[];
  skills: (string | SkillCategory)[];
  languages: CvLanguage[];
  certifications: CvCertification[];
  interests?: string[];
  personal_qualities?: string[];
}
