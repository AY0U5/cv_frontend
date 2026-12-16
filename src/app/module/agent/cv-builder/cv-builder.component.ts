import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray, FormControl } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { ThemeService } from '../../../shared/services/theme.service';
import { CvExtractionService } from '../../../shared/services/cv-extraction.service';
import { CvGeneratorService } from '../../../shared/services/cv-generator.service';
import { GenerateCv } from '../../../shared/models/generate-cv';
import { GenerateCvResponse } from '../../../shared/models/generate-cv-response';
import { ExtractedCv, ExtractionConfidenceScores } from '../../../shared/models/extracted-cv';
import { CvProfile } from '../../../shared/models/cv-profile';
import { ToastService } from '../../../shared/services/toast.service';
import { LayoutService } from '../../../shared/services/layout.service';

export interface ConfidenceEntry {
  key: keyof ExtractionConfidenceScores;
  label: string;
  score: number;
}

@Component({
  selector: 'app-cv-builder',
  templateUrl: './cv-builder.component.html',
  styleUrls: ['./cv-builder.component.css']
})
export class CvBuilderComponent implements OnInit {
  cvForm!: FormGroup;
  currentLang: string = 'fr';
  extractionLang: 'auto' | 'fr' | 'en' = 'auto';
  generateCVSelected = true;
  generateLetterSelected = false;

  isExtracting = false;
  isGenerating = false;
  mobileView: 'edit' | 'preview' = 'edit';
  extractionResult: ExtractedCv | null = null;
  generatedCvResult: GenerateCvResponse | null = null;
  languageMismatchWarning: string | null = null;
  showExtractionDetails = true;

  private readonly maxUploadBytes = 10 * 1024 * 1024;
  private readonly allowedExtensions = ['.pdf', '.docx', '.txt'];

  constructor(
    private fb: FormBuilder,
    private translate: TranslateService,
    public themeService: ThemeService,
    private extractionService: CvExtractionService,
    private generationService: CvGeneratorService,
    private toast: ToastService,
    public layout: LayoutService
  ) {
    const lang = this.translate.currentLang;
    this.currentLang = lang === 'en' || lang === 'fr' ? lang : 'fr';
  }

  ngOnInit(): void {
    this.cvForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      linkedin: [''],
      github: [''],
      portfolio: [''],
      address: [''],
      nationality: [''],
      professional_summary: [''],
      job_description: [''],
      education: this.fb.array([]),
      experience: this.fb.array([]),
      projects: this.fb.array([]),
      languages: this.fb.array([]),
      certifications: this.fb.array([]),
      skills: this.fb.array([]),
      interests: this.fb.array([]),
      personal_qualities: this.fb.array([])
    });

    this.addExperience();
    this.addEducation();
    this.addLanguage();
  }

  // --- Experience helpers ---
  get experienceControls() { return (this.cvForm.get('experience') as FormArray).controls; }

  private createExperienceGroup(exp?: any): FormGroup {
    return this.fb.group({
      company: [exp?.company || ''],
      position: [exp?.position || ''],
      period: [exp?.period || ''],
      location: [exp?.location || ''],
      description: [exp?.description || ''],
      achievements: this.toStringFormArray(exp?.achievements),
      technologies: this.toStringFormArray(exp?.technologies)
    });
  }

  addExperience(): void {
    (this.cvForm.get('experience') as FormArray).push(this.createExperienceGroup());
  }

  removeExperience(index: number): void {
    (this.cvForm.get('experience') as FormArray).removeAt(index);
  }

  getExperienceAchievements(expIndex: number): FormArray {
    return (this.cvForm.get('experience') as FormArray).at(expIndex).get('achievements') as FormArray;
  }

  addExperienceAchievement(expIndex: number): void {
    this.getExperienceAchievements(expIndex).push(new FormControl(''));
  }

  removeExperienceAchievement(expIndex: number, achIndex: number): void {
    this.getExperienceAchievements(expIndex).removeAt(achIndex);
  }

  getExperienceTechnologies(expIndex: number): FormArray {
    return (this.cvForm.get('experience') as FormArray).at(expIndex).get('technologies') as FormArray;
  }

  addExperienceTechnology(expIndex: number): void {
    this.getExperienceTechnologies(expIndex).push(new FormControl(''));
  }

  removeExperienceTechnology(expIndex: number, techIndex: number): void {
    this.getExperienceTechnologies(expIndex).removeAt(techIndex);
  }

  // --- Education helpers ---
  get educationControls() { return (this.cvForm.get('education') as FormArray).controls; }

  private createEducationGroup(edu?: any): FormGroup {
    return this.fb.group({
      institution: [edu?.institution || ''],
      degree: [edu?.degree || ''],
      field: [edu?.field || ''],
      start_date: [edu?.start_date || ''],
      end_date: [edu?.end_date || ''],
      gpa: [edu?.gpa != null ? String(edu.gpa) : ''],
      location: [edu?.location || '']
    });
  }

  addEducation(): void {
    (this.cvForm.get('education') as FormArray).push(this.createEducationGroup());
  }

  removeEducation(index: number): void {
    (this.cvForm.get('education') as FormArray).removeAt(index);
  }

  // --- Projects helpers ---
  get projectControls() { return (this.cvForm.get('projects') as FormArray).controls; }

  private createProjectGroup(proj?: any): FormGroup {
    return this.fb.group({
      title: [proj?.title || ''],
      description: [proj?.description || ''],
      technologies: this.toStringFormArray(proj?.technologies),
      github: [proj?.github || ''],
      demo: [proj?.demo || '']
    });
  }

  addProject(): void {
    (this.cvForm.get('projects') as FormArray).push(this.createProjectGroup());
  }

  removeProject(index: number): void {
    (this.cvForm.get('projects') as FormArray).removeAt(index);
  }

  getProjectTechnologies(projIndex: number): FormArray {
    return (this.cvForm.get('projects') as FormArray).at(projIndex).get('technologies') as FormArray;
  }

  addProjectTechnology(projIndex: number): void {
    this.getProjectTechnologies(projIndex).push(new FormControl(''));
  }

  removeProjectTechnology(projIndex: number, techIndex: number): void {
    this.getProjectTechnologies(projIndex).removeAt(techIndex);
  }

  // --- Certifications helpers ---
  get certificationControls() { return (this.cvForm.get('certifications') as FormArray).controls; }

  addCertification(): void {
    const certForm = this.fb.group({ name: [''], issuer: [''], year: [''] });
    (this.cvForm.get('certifications') as FormArray).push(certForm);
  }

  removeCertification(index: number): void {
    (this.cvForm.get('certifications') as FormArray).removeAt(index);
  }

  // --- Languages helpers ---
  get languageControls() { return (this.cvForm.get('languages') as FormArray).controls; }

  addLanguage(): void {
    const langForm = this.fb.group({ language: [''], level: [''] });
    (this.cvForm.get('languages') as FormArray).push(langForm);
  }

  removeLanguage(index: number): void {
    (this.cvForm.get('languages') as FormArray).removeAt(index);
  }

  // --- Skills, Interests & Personal Qualities helpers ---
  get skillsControls() { return (this.cvForm.get('skills') as FormArray).controls; }
  addSkill(): void { (this.cvForm.get('skills') as FormArray).push(new FormControl('')); }
  removeSkill(index: number): void { (this.cvForm.get('skills') as FormArray).removeAt(index); }

  get interestsControls() { return (this.cvForm.get('interests') as FormArray).controls; }
  addInterest(): void { (this.cvForm.get('interests') as FormArray).push(new FormControl('')); }
  removeInterest(index: number): void { (this.cvForm.get('interests') as FormArray).removeAt(index); }

  get personalQualitiesControls() { return (this.cvForm.get('personal_qualities') as FormArray).controls; }
  addPersonalQuality(): void { (this.cvForm.get('personal_qualities') as FormArray).push(new FormControl('')); }
  removePersonalQuality(index: number): void { (this.cvForm.get('personal_qualities') as FormArray).removeAt(index); }

  get sectionTitles() {
    if (this.currentLang === 'en') {
      return {
        profile: 'PROFILE',
        education: 'EDUCATION',
        experience: 'PROFESSIONAL EXPERIENCE',
        skills: 'TECHNICAL SKILLS',
        projects: 'PROJECTS',
        certifications: 'CERTIFICATIONS',
        languages: 'LANGUAGES',
        interests: 'INTERESTS',
        qualities: 'PERSONAL QUALITIES',
        technologies: 'Technologies'
      };
    }
    return {
      profile: 'PROFIL',
      education: 'FORMATION',
      experience: 'EXPÉRIENCE PROFESSIONNELLE',
      skills: 'COMPÉTENCES TECHNIQUES',
      projects: 'PROJETS',
      certifications: 'CERTIFICATIONS',
      languages: 'LANGUES',
      interests: 'CENTRES D’INTÉRÊT',
      qualities: 'QUALITÉS PERSONNELLES',
      technologies: 'Technologies'
    };
  }

  stripUrlProtocol(url: unknown): string {
    if (typeof url !== 'string') return '';
    return url.trim().replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
  }

  formatDateRange(start?: string | null, end?: string | null): string {
    const s = typeof start === 'string' ? start.trim() : '';
    const e = typeof end === 'string' ? end.trim() : '';
    if (s && e) return `${s} – ${e}`;
    return s || e || '';
  }

  // --- Preview helpers (avoid rendering blank starter rows) ---
  get previewExperiences(): any[] {
    const list = this.cvForm.get('experience')?.value || [];
    return list.filter((e: any) =>
      this.hasText(e.company) || this.hasText(e.position) || this.hasText(e.period) ||
      this.hasText(e.location) || this.hasText(e.description) ||
      this.cleanStringList(e.achievements).length > 0 || this.cleanStringList(e.technologies).length > 0
    );
  }

  get previewEducation(): any[] {
    const list = this.cvForm.get('education')?.value || [];
    return list.filter((e: any) =>
      this.hasText(e.institution) || this.hasText(e.degree) || this.hasText(e.field) ||
      this.hasText(e.start_date) || this.hasText(e.end_date) || this.hasText(e.gpa) || this.hasText(e.location)
    );
  }

  get previewProjects(): any[] {
    const list = this.cvForm.get('projects')?.value || [];
    return list.filter((p: any) =>
      this.hasText(p.title) || this.hasText(p.description) || this.hasText(p.github) ||
      this.hasText(p.demo) || this.cleanStringList(p.technologies).length > 0
    );
  }

  get previewCertifications(): any[] {
    const list = this.cvForm.get('certifications')?.value || [];
    return list.filter((c: any) => this.hasText(c.name) || this.hasText(c.issuer) || this.hasText(c.year));
  }

  get previewLanguages(): any[] {
    const list = this.cvForm.get('languages')?.value || [];
    return list.filter((l: any) => this.hasText(l.language) || this.hasText(l.level));
  }

  get previewSkills(): string[] {
    return this.cleanStringList(this.cvForm.get('skills')?.value);
  }

  get previewInterests(): string[] {
    return this.cleanStringList(this.cvForm.get('interests')?.value);
  }

  get previewPersonalQualities(): string[] {
    return this.cleanStringList(this.cvForm.get('personal_qualities')?.value);
  }

  // --- Extraction metadata & confidence helpers ---
  getConfidenceEntries(): ConfidenceEntry[] {
    const scores = this.extractionResult?.confidence_scores;
    if (!scores) return [];
    const labels: { key: keyof ExtractionConfidenceScores; label: string }[] = [
      { key: 'contact', label: 'Contact' },
      { key: 'experience', label: 'Experience' },
      { key: 'education', label: 'Education' },
      { key: 'projects', label: 'Projects' },
      { key: 'skills', label: 'Skills' }
    ];
    return labels
      .filter(item => scores[item.key] != null)
      .map(item => ({ key: item.key, label: item.label, score: scores[item.key]! }));
  }

  getSectionConfidence(key: keyof ExtractionConfidenceScores): number | null {
    const val = this.extractionResult?.confidence_scores?.[key];
    return val != null ? val : null;
  }

  getDuplicatesSummary(): { key: string; count: number }[] {
    const dupes = this.extractionResult?.duplicates_removed;
    if (!dupes) return [];
    return Object.entries(dupes)
      .filter(([, count]) => count > 0)
      .map(([key, count]) => ({ key, count }));
  }

  get averageConfidenceScore(): number | null {
    const entries = this.getConfidenceEntries();
    if (entries.length === 0) return null;
    return Math.round(entries.reduce((sum, e) => sum + e.score, 0) / entries.length);
  }

  /**
   * Populates every reactive form field and array from an extracted or saved CV profile.
   */
  populateFormFromProfile(profile: Partial<CvProfile> | any): void {
    if (!profile) return;

    // 1. Scalar fields
    this.cvForm.patchValue({
      name: profile.name || '',
      email: profile.email || '',
      phone: profile.phone || '',
      linkedin: profile.linkedin || '',
      github: profile.github || '',
      portfolio: profile.portfolio || '',
      address: profile.address || '',
      nationality: profile.nationality || '',
      professional_summary: profile.professional_summary || ''
    });

    // 2. Experience FormArray (including achievements & technologies)
    const expArray = this.cvForm.get('experience') as FormArray;
    expArray.clear();
    if (Array.isArray(profile.experience)) {
      profile.experience.forEach((exp: any) => expArray.push(this.createExperienceGroup(exp)));
    }

    // 3. Education FormArray (including gpa & location)
    const eduArray = this.cvForm.get('education') as FormArray;
    eduArray.clear();
    if (Array.isArray(profile.education)) {
      profile.education.forEach((edu: any) => eduArray.push(this.createEducationGroup(edu)));
    }

    // 4. Projects FormArray (including technologies & demo)
    const projectsArray = this.cvForm.get('projects') as FormArray;
    projectsArray.clear();
    if (Array.isArray(profile.projects)) {
      profile.projects.forEach((proj: any) => projectsArray.push(this.createProjectGroup(proj)));
    }

    // 5. Certifications FormArray
    const certsArray = this.cvForm.get('certifications') as FormArray;
    certsArray.clear();
    if (Array.isArray(profile.certifications)) {
      profile.certifications.forEach((cert: any) => {
        certsArray.push(this.fb.group({
          name: [cert?.name || ''],
          issuer: [cert?.issuer || ''],
          year: [cert?.year != null ? String(cert.year) : '']
        }));
      });
    }

    // 6. Languages FormArray
    const langArray = this.cvForm.get('languages') as FormArray;
    langArray.clear();
    if (Array.isArray(profile.languages)) {
      profile.languages.forEach((lang: any) => {
        langArray.push(this.fb.group({
          language: [lang?.language || ''],
          level: [lang?.level || '']
        }));
      });
    }

    // 7. Skills FormArray (Handles both flat string[] and SkillCategory[] objects)
    const skillsArray = this.cvForm.get('skills') as FormArray;
    skillsArray.clear();
    if (Array.isArray(profile.skills)) {
      profile.skills.forEach((skillItem: any) => {
        if (typeof skillItem === 'string' && skillItem.trim()) {
          skillsArray.push(new FormControl(skillItem.trim()));
        } else if (skillItem && typeof skillItem === 'object') {
          if (Array.isArray(skillItem.skills)) {
            skillItem.skills.forEach((subSkill: unknown) => {
              if (typeof subSkill === 'string' && subSkill.trim()) {
                skillsArray.push(new FormControl(subSkill.trim()));
              }
            });
          } else if (typeof skillItem.name === 'string' && skillItem.name.trim()) {
            skillsArray.push(new FormControl(skillItem.name.trim()));
          }
        }
      });
    }

    // 8. Interests & Personal Qualities FormArrays
    this.populateStringFormArray('interests', profile.interests);
    this.populateStringFormArray('personal_qualities', profile.personal_qualities);
  }

  onFileUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input?.files?.[0];
    if (!file) return;

    // Allow re-uploading the same file later
    input.value = '';

    const fileNameLower = file.name.toLowerCase();
    const hasValidExt = this.allowedExtensions.some(ext => fileNameLower.endsWith(ext));
    if (!hasValidExt) {
      this.toast.error('Unsupported file format. Please upload a PDF, DOCX, or TXT file.');
      return;
    }

    if (file.size === 0) {
      this.toast.error('The selected file is empty.');
      return;
    }

    if (file.size > this.maxUploadBytes) {
      this.toast.error('File is too large. Maximum allowed size is 10 MB.');
      return;
    }

    this.isExtracting = true;
    this.languageMismatchWarning = null;
    this.toast.info('Analyzing and extracting all CV sections...');

    const requestedLang = this.extractionLang === 'auto' ? undefined : this.extractionLang;

    this.extractionService.extractCv(file, requestedLang).subscribe({
      next: (response: ExtractedCv) => {
        this.isExtracting = false;
        if (response && response.cv_profile) {
          this.extractionResult = response;
          this.showExtractionDetails = true;
          this.populateFormFromProfile(response.cv_profile);

          if (this.extractionLang === 'auto' && (response.detected_language === 'fr' || response.detected_language === 'en')) {
            this.currentLang = response.detected_language;
          } else if (
            requestedLang &&
            response.detected_language &&
            response.detected_language !== response.language
          ) {
            const chosenLabel = response.language.toUpperCase();
            const detectedLabel = response.detected_language.toUpperCase();
            this.languageMismatchWarning =
              `You selected ${chosenLabel}, but the uploaded CV appears to be in ${detectedLabel}.`;
            this.toast.warning(this.languageMismatchWarning);
          }

          const totalExtracted = this.countExtractedEntries(response.cv_profile);
          this.toast.success(`CV imported successfully! (${totalExtracted} entries extracted across all sections)`);
        }
      },
      error: (err) => {
        this.isExtracting = false;
        this.toast.error(this.resolveExtractionError(err));
        console.error('Erreur lors de l\'extraction du CV :', err);
      }
    });
  }

  generatePDF(): void {
    if (this.cvForm.valid) {
      const raw = this.cvForm.value;
      const cleanSkills = this.cleanStringList(raw.skills);
      const cleanInterests = this.cleanStringList(raw.interests);
      const cleanQualities = this.cleanStringList(raw.personal_qualities);

      const cvProfileData: CvProfile = {
        name: raw.name?.trim(),
        email: raw.email?.trim(),
        phone: raw.phone?.trim(),
        linkedin: this.nullIfEmpty(raw.linkedin),
        github: this.nullIfEmpty(raw.github),
        portfolio: this.nullIfEmpty(raw.portfolio),
        address: this.nullIfEmpty(raw.address),
        nationality: this.nullIfEmpty(raw.nationality),
        professional_summary: this.nullIfEmpty(raw.professional_summary),
        experience: (raw.experience || [])
          .map((exp: any) => ({
            company: exp.company?.trim() || '',
            position: exp.position?.trim() || '',
            period: this.nullIfEmpty(exp.period),
            location: this.nullIfEmpty(exp.location),
            description: this.nullIfEmpty(exp.description),
            achievements: this.cleanStringList(exp.achievements),
            technologies: this.cleanStringList(exp.technologies)
          }))
          .filter((exp: any) =>
            exp.company || exp.position || exp.description ||
            exp.achievements.length > 0 || exp.technologies.length > 0
          ),
        education: (raw.education || [])
          .map((edu: any) => ({
            institution: edu.institution?.trim() || '',
            degree: edu.degree?.trim() || '',
            field: edu.field?.trim() || '',
            start_date: this.nullIfEmpty(edu.start_date),
            end_date: this.nullIfEmpty(edu.end_date),
            gpa: this.parseNumericGpa(edu.gpa),
            location: this.nullIfEmpty(edu.location)
          }))
          .filter((edu: any) => edu.institution || edu.degree || edu.field),
        projects: (raw.projects || [])
          .map((proj: any) => ({
            title: proj.title?.trim() || '',
            description: this.nullIfEmpty(proj.description),
            technologies: this.cleanStringList(proj.technologies),
            github: this.nullIfEmpty(proj.github),
            demo: this.nullIfEmpty(proj.demo)
          }))
          .filter((proj: any) =>
            proj.title || proj.description || proj.github || proj.demo || proj.technologies.length > 0
          ),
        skills: cleanSkills.length > 0 ? [{ category: 'Skills', skills: cleanSkills }] : [],
        languages: (raw.languages || [])
          .map((lang: any) => ({
            language: lang.language?.trim() || '',
            level: this.nullIfEmpty(lang.level)
          }))
          .filter((lang: any) => lang.language),
        certifications: (raw.certifications || [])
          .map((c: any) => ({
            name: c.name?.trim() || '',
            issuer: c.issuer?.trim() || '',
            year: c.year ? parseInt(String(c.year), 10) || null : null
          }))
          .filter((c: any) => c.name || c.issuer)
      };

      if (cleanInterests.length > 0) {
        cvProfileData.interests = cleanInterests;
      }
      if (cleanQualities.length > 0) {
        cvProfileData.personal_qualities = cleanQualities;
      }

      const payload: GenerateCv = {
        cv_profile: cvProfileData,
        language: this.currentLang,
        job_description: this.hasText(raw.job_description) ? raw.job_description.trim() : undefined
      };

      this.isGenerating = true;
      this.toast.info('Generating your optimized CV. This might take a few seconds...');

      this.generationService.generateCv(payload).subscribe({
        next: (response: GenerateCvResponse) => {
          this.isGenerating = false;
          this.generatedCvResult = response;
          this.toast.success('CV generated successfully!');
          if (response?.download_url) {
            window.open(response.download_url, '_blank');
          }
        },
        error: (error) => {
          this.isGenerating = false;
          this.toast.error('Failed to generate CV. Please try again.');
          console.error('Erreur lors de la génération du CV :', error);
        }
      });
    } else {
      this.toast.warning('Please fill in all required fields (Name, Email, Phone).');
      this.cvForm.markAllAsTouched();
    }
  }

  generateSelectedDocuments(): void {
    if (!this.generateCVSelected && !this.generateLetterSelected) { return; }
    if (this.generateCVSelected && this.generateLetterSelected) {
      this.generatePDF(); this.generateRecommendationLetter(); return;
    }
    if (this.generateCVSelected) { this.generatePDF(); return; }
    if (this.generateLetterSelected) { this.generateRecommendationLetter(); }
  }

  private generateRecommendationLetter() {}

  private toStringFormArray(values: unknown): FormArray {
    if (!Array.isArray(values)) return this.fb.array([]);
    const controls = values
      .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
      .map(v => new FormControl(v));
    return this.fb.array(controls);
  }

  private populateStringFormArray(controlName: string, values: unknown): void {
    const arr = this.cvForm.get(controlName) as FormArray;
    arr.clear();
    if (!Array.isArray(values)) return;
    values.forEach((item: unknown) => {
      if (typeof item === 'string' && item.trim()) {
        arr.push(new FormControl(item.trim()));
      }
    });
  }

  private hasText(value: unknown): boolean {
    return typeof value === 'string' ? value.trim().length > 0 : value != null && String(value).trim().length > 0;
  }

  cleanStringList(values: unknown): string[] {
    if (!Array.isArray(values)) return [];
    return values
      .filter((v): v is string => typeof v === 'string')
      .map(v => v.trim())
      .filter(v => v.length > 0);
  }

  private nullIfEmpty(value: unknown): any {
    if (typeof value !== 'string') return value ?? null;
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  private parseNumericGpa(gpa: unknown): number | null {
    if (gpa == null || gpa === '') return null;
    const normalized = String(gpa).replace(',', '.').trim();
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : null;
  }

  private countExtractedEntries(profile: CvProfile): number {
    return (
      (profile.experience?.length || 0) +
      (profile.education?.length || 0) +
      (profile.projects?.length || 0) +
      (profile.skills?.length || 0) +
      (profile.certifications?.length || 0) +
      (profile.languages?.length || 0) +
      (profile.interests?.length || 0) +
      (profile.personal_qualities?.length || 0)
    );
  }

  private resolveExtractionError(err: any): string {
    const serverMessage = err?.error?.message || err?.error?.detail;
    switch (err?.status) {
      case 400:
        return serverMessage || 'The uploaded file appears empty or unreadable.';
      case 413:
        return 'File exceeds the 10 MB size limit.';
      case 415:
        return 'Unsupported file type. Please upload a PDF or DOCX file.';
      case 422:
        return serverMessage || 'Could not extract readable text from this file.';
      case 429:
        return 'Too many AI requests right now. Please wait a moment and try again.';
      case 503:
        return 'CV extraction service is currently unavailable (LLM not configured).';
      default:
        return serverMessage || 'Failed to extract CV details.';
    }
  }
}
