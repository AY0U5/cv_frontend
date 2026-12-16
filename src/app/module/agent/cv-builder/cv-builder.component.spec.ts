import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslateModule } from '@ngx-translate/core';
import { of } from 'rxjs';

import { CvBuilderComponent } from './cv-builder.component';
import { ComponentsModule } from '../../../components/components.module';
import { CvGeneratorService } from '../../../shared/services/cv-generator.service';

describe('CvBuilderComponent', () => {
  let component: CvBuilderComponent;
  let fixture: ComponentFixture<CvBuilderComponent>;
  let generatorServiceSpy: jasmine.SpyObj<CvGeneratorService>;

  beforeEach(async () => {
    generatorServiceSpy = jasmine.createSpyObj('CvGeneratorService', ['generateCv']);
    generatorServiceSpy.generateCv.and.returnValue(of({
      status: 'success',
      generated_cv_id: 'cv-1',
      ats_score: 90,
      language: 'fr',
      filename: 'cv.pdf',
      download_url: 'https://example.com/cv.pdf',
      expires_in: 3600
    }));

    await TestBed.configureTestingModule({
      declarations: [CvBuilderComponent],
      imports: [
        FormsModule,
        ReactiveFormsModule,
        HttpClientTestingModule,
        RouterTestingModule,
        TranslateModule.forRoot(),
        ComponentsModule
      ],
      providers: [
        { provide: CvGeneratorService, useValue: generatorServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CvBuilderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should populate all extracted CV fields including portfolio, achievements, technologies, gpa, location, demo, interests, and personal_qualities', () => {
    const extractedProfile = {
      name: 'Marie Dupont',
      email: 'marie@example.com',
      phone: '+33 6 12 34 56 78',
      linkedin: 'https://linkedin.com/in/mariedupont',
      github: 'https://github.com/mariedupont',
      portfolio: 'https://mariedupont.dev',
      address: 'Paris, France',
      nationality: 'Française',
      professional_summary: 'Ingénieure data avec 3 ans d\'expérience.',
      education: [
        {
          institution: 'INSA Lyon',
          degree: 'Master',
          field: 'Informatique',
          start_date: '2018',
          end_date: '2020',
          gpa: '15.5',
          location: 'Lyon'
        }
      ],
      experience: [
        {
          company: 'Acme',
          position: 'Data Engineer',
          period: '2 ans',
          location: 'Paris',
          description: null,
          achievements: ['Mise en place du pipeline de facturation', 'Réduction de 30% des coûts'],
          technologies: ['Python', 'Airflow']
        }
      ],
      projects: [
        {
          title: 'OpenPipeline',
          description: 'ETL open-source',
          technologies: ['Python', 'Docker'],
          github: 'https://github.com/marie/openpipeline',
          demo: 'https://demo.openpipeline.dev'
        }
      ],
      skills: ['Python', 'SQL', 'Docker'],
      languages: [{ language: 'Anglais', level: 'Courant' }],
      certifications: [{ name: 'AWS SAA', issuer: 'Amazon', year: 2023 }],
      interests: ['Randonnée', 'Photographie'],
      personal_qualities: ['Rigueur', 'Esprit d\'équipe']
    };

    component.populateFormFromProfile(extractedProfile);
    fixture.detectChanges();

    expect(component.cvForm.get('portfolio')?.value).toBe('https://mariedupont.dev');
    expect(component.cvForm.get('nationality')?.value).toBe('Française');

    expect(component.previewExperiences.length).toBe(1);
    expect(component.previewExperiences[0].achievements).toEqual([
      'Mise en place du pipeline de facturation',
      'Réduction de 30% des coûts'
    ]);
    expect(component.previewExperiences[0].technologies).toEqual(['Python', 'Airflow']);

    expect(component.previewEducation[0].gpa).toBe('15.5');
    expect(component.previewEducation[0].location).toBe('Lyon');

    expect(component.previewProjects[0].demo).toBe('https://demo.openpipeline.dev');
    expect(component.previewProjects[0].technologies).toEqual(['Python', 'Docker']);

    expect(component.previewSkills).toEqual(['Python', 'SQL', 'Docker']);
    expect(component.previewLanguages.length).toBe(1);
    expect(component.previewCertifications.length).toBe(1);
    expect(component.previewInterests).toEqual(['Randonnée', 'Photographie']);
    expect(component.previewPersonalQualities).toEqual(['Rigueur', 'Esprit d\'équipe']);
  });

  it('should sanitize payload properly when generating PDF', () => {
    component.populateFormFromProfile({
      name: 'Marie Dupont',
      email: 'marie@example.com',
      phone: '+33612345678',
      education: [{ institution: 'INSA', degree: 'Master', field: 'CS', gpa: '15,5', location: 'Lyon' }],
      experience: [{ company: 'Acme', position: 'Dev', achievements: ['Built ETL'], technologies: ['Python'] }],
      projects: [],
      skills: ['Python', 'SQL'],
      languages: [],
      certifications: [{ name: 'AWS', issuer: 'Amazon', year: '2023' }],
      interests: ['Hiking'],
      personal_qualities: ['Rigor']
    });

    spyOn(window, 'open');
    component.generatePDF();

    expect(generatorServiceSpy.generateCv).toHaveBeenCalled();
    const payload = generatorServiceSpy.generateCv.calls.mostRecent().args[0];
    expect(payload.cv_profile.education[0].gpa).toBe(15.5);
    expect(payload.cv_profile.skills).toEqual([{ category: 'Skills', skills: ['Python', 'SQL'] }]);
    expect(payload.cv_profile.certifications[0].year).toBe(2023);
    expect(payload.cv_profile.interests).toEqual(['Hiking']);
    expect(payload.cv_profile.personal_qualities).toEqual(['Rigor']);
  });
});
