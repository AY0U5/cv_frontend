import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, FormControl } from '@angular/forms';
import { ProfileService, SearchProfile } from '../../../shared/services/profile.service';
import { ToastService } from '../../../shared/services/toast.service';
import { LayoutService } from '../../../shared/services/layout.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html'
})
export class ProfileComponent implements OnInit {
  profileForm!: FormGroup;
  isLoading = true;
  isSaving = false;
  isDeleting = false;
  showResetDialog = false;
  errorMessage = '';

  remoteOptions = ['any', 'remote', 'hybrid', 'onsite'];
  experienceOptions = ['any', 'student', 'entry', 'junior', 'mid', 'senior', 'lead'];
  currencyOptions = ['EUR', 'USD', 'GBP', 'CHF', 'CAD', 'AUD'];

  constructor(
    private fb: FormBuilder,
    private profileService: ProfileService,
    private toast: ToastService,
    public layout: LayoutService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadProfile();
  }

  initForm(): void {
    this.profileForm = this.fb.group({
      target_titles: this.fb.array([]),
      skills: this.fb.array([]),
      languages: this.fb.array([]),
      locations: this.fb.array([]),
      employment_types: this.fb.array([]),
      sectors: this.fb.array([]),
      excluded_keywords: this.fb.array([]),
      excluded_companies: this.fb.array([]),
      preferred_companies: this.fb.array([]),
      remote_preference: ['any'],
      experience_level: ['mid'],
      salary_min: [null],
      salary_max: [null],
      salary_currency: ['EUR']
    });
  }

  loadProfile(): void {
    this.isLoading = true;
    this.profileService.getProfile().subscribe({
      next: (profile) => {
        this.patchArrayField('target_titles', profile.target_titles || []);
        this.patchArrayField('skills', profile.skills || []);
        this.patchArrayField('languages', profile.languages || []);
        this.patchArrayField('locations', profile.locations || []);
        this.patchArrayField('employment_types', profile.employment_types || []);
        this.patchArrayField('sectors', profile.sectors || []);
        this.patchArrayField('excluded_keywords', profile.excluded_keywords || []);
        this.patchArrayField('excluded_companies', profile.excluded_companies || []);
        this.patchArrayField('preferred_companies', profile.preferred_companies || []);
        this.profileForm.patchValue({
          remote_preference: profile.remote_preference || 'any',
          experience_level: profile.experience_level || 'mid',
          salary_min: profile.salary_min ?? null,
          salary_max: profile.salary_max ?? null,
          salary_currency: profile.salary_currency || profile.currency || 'EUR'
        });
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  private patchArrayField(field: string, values: string[]): void {
    const arr = this.profileForm.get(field) as FormArray;
    arr.clear();
    values.forEach(v => arr.push(new FormControl(v)));
  }

  private cleanArray(values: unknown): string[] {
    if (!Array.isArray(values)) return [];
    return values
      .filter((v): v is string => typeof v === 'string')
      .map(v => v.trim())
      .filter(v => v.length > 0);
  }

  getArray(field: string): FormArray {
    return this.profileForm.get(field) as FormArray;
  }

  addItem(field: string): void {
    (this.profileForm.get(field) as FormArray).push(new FormControl(''));
  }

  removeItem(field: string, index: number): void {
    (this.profileForm.get(field) as FormArray).removeAt(index);
  }

  save(): void {
    this.isSaving = true;
    const raw = this.profileForm.value;
    const payload: SearchProfile = {
      target_titles: this.cleanArray(raw.target_titles),
      skills: this.cleanArray(raw.skills),
      languages: this.cleanArray(raw.languages),
      locations: this.cleanArray(raw.locations),
      employment_types: this.cleanArray(raw.employment_types),
      sectors: this.cleanArray(raw.sectors),
      excluded_keywords: this.cleanArray(raw.excluded_keywords),
      excluded_companies: this.cleanArray(raw.excluded_companies),
      preferred_companies: this.cleanArray(raw.preferred_companies),
      remote_preference: raw.remote_preference || 'any',
      experience_level: raw.experience_level || 'mid',
      salary_min: raw.salary_min !== '' && raw.salary_min != null ? Number(raw.salary_min) : null,
      salary_max: raw.salary_max !== '' && raw.salary_max != null ? Number(raw.salary_max) : null,
      salary_currency: raw.salary_currency || 'EUR'
    };

    this.profileService.saveProfile(payload).subscribe({
      next: () => {
        this.isSaving = false;
        this.toast.success('Search profile saved successfully!');
      },
      error: () => {
        this.isSaving = false;
        this.toast.error('Failed to save profile. Please try again.');
      }
    });
  }

  confirmReset(): void {
    this.isDeleting = true;
    this.profileService.deleteProfile().subscribe({
      next: () => {
        this.isDeleting = false;
        this.showResetDialog = false;
        this.initForm();
        this.toast.info('Search profile cleared.');
      },
      error: () => {
        this.isDeleting = false;
        this.showResetDialog = false;
        this.toast.error('Could not reset profile.');
      }
    });
  }
}
