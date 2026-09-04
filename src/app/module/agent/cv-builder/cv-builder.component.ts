import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray, FormControl } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { ThemeService } from '../../../shared/services/theme.service';
import { CvProfile } from "../../../shared/models/cv-profile";
import { CvExtractionService } from "../../../shared/services/cv-extraction.service";
import { CvGeneratorService } from "../../../shared/services/cv-generator.service";
import {GenerateCv} from "../../../shared/models/generate-cv";


@Component({
  selector: 'app-cv-builder',
  templateUrl: './cv-builder.component.html',
  styleUrls: ['./cv-builder.component.css']
})
export class CvBuilderComponent implements OnInit {
  cvForm!: FormGroup;
  currentLang: string = 'fr';

  constructor(
    private fb: FormBuilder,
    private translate: TranslateService,
    public themeService: ThemeService,
    private extractionService: CvExtractionService,
    private generationService: CvGeneratorService
  ) {
    this.currentLang = this.translate.currentLang || 'fr';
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

  get experienceControls() { return (this.cvForm.get('experience') as FormArray).controls; }
  addExperience(): void {
    const expForm = this.fb.group({ company: [''], position: [''], period: [''], location: [''], description: [''], achievements: this.fb.array([]), technologies: this.fb.array([]) });
    (this.cvForm.get('experience') as FormArray).push(expForm);
  }
  removeExperience(index: number): void { (this.cvForm.get('experience') as FormArray).removeAt(index); }

  get educationControls() { return (this.cvForm.get('education') as FormArray).controls; }
  addEducation(): void {
    const eduForm = this.fb.group({ institution: [''], degree: [''], field: [''], start_date: [''], end_date: [''], gpa: [''], location: [''] });
    (this.cvForm.get('education') as FormArray).push(eduForm);
  }
  removeEducation(index: number): void { (this.cvForm.get('education') as FormArray).removeAt(index); }

  get languageControls() { return (this.cvForm.get('languages') as FormArray).controls; }
  addLanguage(): void {
    const langForm = this.fb.group({ language: [''], level: [''] });
    (this.cvForm.get('languages') as FormArray).push(langForm);
  }
  removeLanguage(index: number): void { (this.cvForm.get('languages') as FormArray).removeAt(index); }

  get skillsControls() { return (this.cvForm.get('skills') as FormArray).controls; }
  addSkill(): void { (this.cvForm.get('skills') as FormArray).push(new FormControl('')); }
  removeSkill(index: number): void { (this.cvForm.get('skills') as FormArray).removeAt(index); }

  onFileUpload(event: any): void {
    const file = event.target.files[0];
    if (file) {
      console.log('Fichier sélectionné pour extraction :', file.name);
      this.extractionService.extractCv(file).subscribe({
        next: (response: any) => {
          console.log('Réponse globale de l\'extraction :', response);
          if (response && response.cv_profile) {
            this.cvForm.patchValue(response.cv_profile);
          }
        },
        error: (err) => {
          console.error('Erreur lors de l\'extraction du CV :', err);
        }
      });
    }
  }

  generatePDF(): void {
    if (this.cvForm.valid) {
      const cvProfileData: CvProfile = this.cvForm.value;

      const payload: GenerateCv = {
        cv_profile: cvProfileData,
        language: this.currentLang // Injection de la langue courante pour l'API
      };

      this.generationService.generateCv(payload).subscribe({
        next: (response: any) => {
          // L'API renvoie un download_url temporaire
          if (response?.download_url) {
            window.open(response.download_url, '_blank');
          }
        },
        error: (error) => {
          console.error('Erreur lors de la génération du CV :', error);
        }
      });
    } else {
      this.cvForm.markAllAsTouched();
    }
  }
}
