import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SelectedJob } from '../../shared/models/conversation';
import { JobSearchService } from '../../shared/services/job-search.service';
import { ToastService } from '../../shared/services/toast.service';

@Component({
  selector: 'app-job-carousel',
  templateUrl: './job-carousel.component.html'
})
export class JobCarouselComponent {
  @Input() jobs: SelectedJob[] = [];
  @Input() isLoadingJobs: boolean = false;
  @Output() applicationCreated = new EventEmitter<void>();

  applyingJobIds = new Set<string>();

  selectedJob: SelectedJob | null = null;
  selectedJobDetail: any = null;
  isLoadingDetail = false;
  detailError: string | null = null;

  constructor(
    private jobSearchService: JobSearchService,
    private toast: ToastService
  ) {}

  getJobId(job: SelectedJob): string {
    return job.job_offer_id || job.id || '';
  }

  getSummary(job: SelectedJob): string {
    return job.summary || job.description || '';
  }

  getMatchPercent(job: SelectedJob): number | null {
    if (job.match_score == null) return null;
    return job.match_score <= 1 ? Math.round(job.match_score * 100) : Math.round(job.match_score);
  }

  getSalaryLabel(job: SelectedJob): string {
    if (job.salary_min == null && job.salary_max == null) return '';
    const curr = job.salary_currency || 'EUR';
    if (job.salary_min != null && job.salary_max != null) {
      return `${job.salary_min}–${job.salary_max} ${curr}`;
    }
    return `${job.salary_min ?? job.salary_max} ${curr}`;
  }

  isApplying(job: SelectedJob): boolean {
    return this.applyingJobIds.has(this.getJobId(job));
  }

  openDetail(job: SelectedJob): void {
    const id = this.getJobId(job);
    this.selectedJob = job;
    this.selectedJobDetail = {
      job: { ...job },
      freshness: job.freshness || 'unknown',
      application: job.application ? { apply_url: job.application.application_url } : null
    };
    this.detailError = null;

    if (!id) return;

    this.isLoadingDetail = true;
    this.jobSearchService.getJobById(id).subscribe({
      next: (res) => {
        this.isLoadingDetail = false;
        this.selectedJobDetail = {
          ...res,
          job: {
            ...job,
            ...(res?.job || {})
          }
        };
        if (res?.freshness) {
          job.freshness = res.freshness;
        }
      },
      error: (err) => {
        this.isLoadingDetail = false;
        if (err?.status === 404) {
          this.detailError = 'Full live details are unavailable for this offer; showing cached summary.';
        }
      }
    });
  }

  closeDetail(): void {
    this.selectedJob = null;
    this.selectedJobDetail = null;
    this.isLoadingDetail = false;
    this.detailError = null;
  }

  toggleFavorite(job: SelectedJob, event?: Event): void {
    event?.stopPropagation();
    const id = this.getJobId(job);
    if (!id) return;

    if (job.is_saved) {
      this.jobSearchService.removeFavorite(id).subscribe({
        next: () => {
          job.is_saved = false;
          this.toast.info('Removed from saved jobs.');
        },
        error: () => this.toast.error('Could not update saved job.')
      });
    } else {
      this.jobSearchService.saveFavorite(id).subscribe({
        next: () => {
          job.is_saved = true;
          this.toast.success('Job saved!');
        },
        error: () => this.toast.error('Could not save job.')
      });
    }
  }

  applyToJob(job: SelectedJob, event?: Event): void {
    event?.stopPropagation();
    const id = this.getJobId(job);
    if (!id || this.applyingJobIds.has(id)) return;

    this.applyingJobIds.add(id);
    this.jobSearchService.applyToJob(id, {}).subscribe({
      next: (res) => {
        this.applyingJobIds.delete(id);
        job.application = {
          id: res?.application_id || '',
          status: res?.application_status || 'manual_required',
          application_url: res?.application_url || null
        };
        this.applicationCreated.emit();

        if (res?.application_url) {
          this.toast.success('Application prepared! Opening external page...');
          window.open(res.application_url, '_blank', 'noopener');
        } else {
          this.toast.info(res?.message || `Status: ${job.application.status}`);
        }
      },
      error: (err) => {
        this.applyingJobIds.delete(id);
        const msg = err?.error?.message || 'Failed to prepare application.';
        this.toast.error(msg);
      }
    });
  }
}
