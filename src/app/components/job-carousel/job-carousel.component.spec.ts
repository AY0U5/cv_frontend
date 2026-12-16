import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { JobCarouselComponent } from './job-carousel.component';
import { SharedIconsModule } from '../../shared/shared-icons.module';
import { environment } from '../../../environments/environments';

describe('JobCarouselComponent', () => {
  let component: JobCarouselComponent;
  let fixture: ComponentFixture<JobCarouselComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [JobCarouselComponent],
      imports: [HttpClientTestingModule, RouterTestingModule, SharedIconsModule]
    }).compileComponents();

    fixture = TestBed.createComponent(JobCarouselComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('opens job details drawer and fetches full job details via GET /api/jobs/{id}', () => {
    const sampleJob = {
      job_offer_id: 'job-123',
      title: 'Backend Python Engineer',
      company: 'Globex',
      location: 'Paris, France',
      summary: 'Short summary',
      match_score: 0.85,
      freshness: 'fresh'
    };

    component.jobs = [sampleJob];
    fixture.detectChanges();

    const card = fixture.nativeElement.querySelector('article');
    card.click();

    const req = httpMock.expectOne(`${environment.apiUrl}api/jobs/job-123`);
    expect(req.request.method).toBe('GET');
    req.flush({
      status: 'success',
      job: {
        ...sampleJob,
        description: 'Full detailed job description for Backend Python Engineer.'
      },
      application: {
        method: 'external_url',
        can_be_assisted: false,
        apply_url: 'https://careers.globex.example/apply/123'
      },
      freshness: 'fresh'
    });

    fixture.detectChanges();
    expect(component.selectedJob?.job_offer_id).toBe('job-123');
    expect(component.selectedJobDetail?.job?.description).toContain('Full detailed job description');
    expect(fixture.nativeElement.querySelector('#agent-job-detail-title')?.textContent).toContain('Backend Python Engineer');
  });
});
