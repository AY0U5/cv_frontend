import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';

import { StatsComponent } from './stats.component';
import { ComponentsModule } from '../../../components/components.module';
import { StatsService } from '../../../shared/services/stats.service';
import { AuthService } from '../../../shared/services/auth.service';
import { CvStorageService } from '../../../shared/services/cv-storage.service';

describe('StatsComponent', () => {
  let component: StatsComponent;
  let fixture: ComponentFixture<StatsComponent>;

  beforeEach(async () => {
    const statsSpy = jasmine.createSpyObj('StatsService', ['getDashboardStats']);
    statsSpy.getDashboardStats.and.returnValue(of({
      documents: { cv_total: 3, cover_letter_total: 2 },
      jobs: { searches: 5 },
      applications: { total: 4 },
      matching: {
        avg_score: 0.78,
        best_score: 0.91,
        top_missing_skills: [{ skill: 'Kubernetes', count: 3 }]
      },
      auto_apply: { prepared_count: 1 }
    }));

    const authSpy = jasmine.createSpyObj('AuthService', ['getMe']);
    authSpy.getMe.and.returnValue(of({ id: '1', email: 'marie@example.com' }));

    const storageSpy = jasmine.createSpyObj('CvStorageService', ['getCvs', 'getLetters']);
    storageSpy.getCvs.and.returnValue(of([]));
    storageSpy.getLetters.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      declarations: [StatsComponent],
      imports: [
        HttpClientTestingModule,
        RouterTestingModule,
        ComponentsModule
      ],
      providers: [
        { provide: StatsService, useValue: statsSpy },
        { provide: AuthService, useValue: authSpy },
        { provide: CvStorageService, useValue: storageSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(StatsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should compute totalDocuments using cv_total + cover_letter_total without NaN', () => {
    expect(component.cvTotal).toBe(3);
    expect(component.coverLetterTotal).toBe(2);
    expect(component.totalDocuments).toBe(5);
    expect(component.avgMatchPercent).toBe(78);
    expect(component.bestMatchPercent).toBe(91);
    expect(component.getMissingSkillLabel({ skill: 'Kubernetes', count: 3 })).toBe('Kubernetes');
    expect(component.getMissingSkillCount({ skill: 'Kubernetes', count: 3 })).toBe(3);
  });
});
