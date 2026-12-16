import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { GenerateLetterResponse } from '../../../shared/models/generate-letter-response';
import { CvGeneratorService } from '../../../shared/services/cv-generator.service';
import { CvExtractionService } from '../../../shared/services/cv-extraction.service';
import { GenerateLetter } from '../../../shared/models/generate-letter';
import { CvProfile } from '../../../shared/models/cv-profile';
import { ThemeService } from '../../../shared/services/theme.service';
import { ToastService } from '../../../shared/services/toast.service';
import { LayoutService } from '../../../shared/services/layout.service';

@Component({
  selector: 'app-letter-builder',
  templateUrl: './letter-builder.component.html',
  styleUrls: ['./letter-builder.component.css']
})
export class LetterBuilderComponent implements OnInit {
  letterForm!: FormGroup;
  isLoading = false;
  isExtracting = false;
  extractedProfile: Partial<CvProfile> | null = null;
  response: GenerateLetterResponse | null = null;
  errorMessage: string | null = null;
  today = new Date();

  toneOptions = [
    { value: 'professional', label: 'Professional' },
    { value: 'enthusiastic', label: 'Enthusiastic' },
    { value: 'concise', label: 'Concise' },
    { value: 'formal', label: 'Formal' }
  ];

  lengthOptions = [
    { value: 'short', label: 'Short' },
    { value: 'standard', label: 'Standard' },
    { value: 'detailed', label: 'Detailed' }
  ];

  constructor(
    private fb: FormBuilder,
    private cvService: CvGeneratorService,
    private extractionService: CvExtractionService,
    public themeService: ThemeService,
    private toast: ToastService,
    public layout: LayoutService
  ) {}

  ngOnInit(): void {
    this.letterForm = this.fb.group({
      cv_profile: this.fb.group({
        name: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        phone: ['', Validators.required],
        address: [''],
        professional_summary: ['']
      }),
      job_description: ['', Validators.required],
      language: ['fr'],
      tone: ['professional'],
      length: ['standard'],
      company_name: [''],
      position: [''],
      location: [''],
      recipient_name: [''],
      company_address: [''],
      custom_instructions: ['', Validators.maxLength(1000)]
    });
  }

  onImportCv(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input?.files?.[0];
    if (!file) return;
    input.value = '';

    this.isExtracting = true;
    this.toast.info('Extracting candidate details from CV...');
    this.extractionService.extractCv(file).subscribe({
      next: (res) => {
        this.isExtracting = false;
        if (res?.cv_profile) {
          this.extractedProfile = res.cv_profile;
          this.letterForm.get('cv_profile')?.patchValue({
            name: res.cv_profile.name || '',
            email: res.cv_profile.email || '',
            phone: res.cv_profile.phone || '',
            address: res.cv_profile.address || '',
            professional_summary: res.cv_profile.professional_summary || ''
          });
          if (res.detected_language === 'fr' || res.detected_language === 'en') {
            this.letterForm.patchValue({ language: res.detected_language });
          }
          this.toast.success('Candidate profile imported into cover letter form.');
        }
      },
      error: () => {
        this.isExtracting = false;
        this.toast.error('Could not extract CV details.');
      }
    });
  }

  onSubmit(): void {
    if (this.letterForm.invalid) {
      this.letterForm.markAllAsTouched();
      this.toast.warning('Please fill in candidate contact fields and the job description.');
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;
    this.response = null;

    const raw = this.letterForm.value;
    const profileFormVal = raw.cv_profile;
    const mergedProfile: CvProfile = {
      education: this.extractedProfile?.education || [],
      experience: this.extractedProfile?.experience || [],
      projects: this.extractedProfile?.projects || [],
      skills: this.extractedProfile?.skills || [],
      languages: this.extractedProfile?.languages || [],
      certifications: this.extractedProfile?.certifications || [],
      ...(this.extractedProfile || {}),
      name: profileFormVal.name?.trim(),
      email: profileFormVal.email?.trim(),
      phone: profileFormVal.phone?.trim(),
      address: profileFormVal.address?.trim() || undefined,
      professional_summary: profileFormVal.professional_summary?.trim() || undefined
    };

    const payload: GenerateLetter = {
      cv_profile: mergedProfile,
      job_description: raw.job_description?.trim(),
      language: raw.language || 'fr',
      tone: raw.tone || 'professional',
      length: raw.length || 'standard',
      company_name: raw.company_name?.trim() || undefined,
      position: raw.position?.trim() || undefined,
      location: raw.location?.trim() || undefined,
      recipient_name: raw.recipient_name?.trim() || undefined,
      company_address: raw.company_address?.trim() || undefined,
      custom_instructions: raw.custom_instructions?.trim() || undefined
    };

    this.toast.info('Generating cover letter...');

    this.cvService.generateLetter(payload).subscribe({
      next: (res: GenerateLetterResponse) => {
        this.response = res;
        this.isLoading = false;
        this.toast.success('Cover letter generated!');
        if (res.download_url) {
          window.open(res.download_url, '_blank', 'noopener');
        }
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'An error occurred during generation.';
        this.toast.error('Generation failed.');
        this.isLoading = false;
        console.error(err);
      }
    });
  }
}
