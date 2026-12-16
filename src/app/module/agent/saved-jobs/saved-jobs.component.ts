import { Component, OnInit } from '@angular/core';
import { JobSearchService } from '../../../shared/services/job-search.service';
import { ToastService } from '../../../shared/services/toast.service';
import { LayoutService } from '../../../shared/services/layout.service';

@Component({
  selector: 'app-saved-jobs',
  templateUrl: './saved-jobs.component.html'
})
export class SavedJobsComponent implements OnInit {
  isLoading = true;
  savedJobs: any[] = [];
  errorMessage = '';
  applyingIds = new Set<string>();

  constructor(
    private jobSearchService: JobSearchService,
    private toast: ToastService,
    public layout: LayoutService
  ) {}

  ngOnInit(): void {
    this.loadSavedJobs();
  }

  loadSavedJobs(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.jobSearchService.getSavedJobs().subscribe({
      next: (data) => {
        this.savedJobs = Array.isArray(data) ? data : (data?.jobs || []);
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Failed to load saved jobs.';
        this.toast.error('Could not load your saved jobs.');
      }
    });
  }

  getJobId(job: any): string {
    return job.job_offer_id || job.id || '';
  }

  getMatchPercent(job: any): number | null {
    if (job.match_score == null) return null;
    return job.match_score <= 1 ? Math.round(job.match_score * 100) : Math.round(job.match_score);
  }

  removeJob(job: any): void {
    const id = this.getJobId(job);
    if (!id) return;
    this.jobSearchService.removeFavorite(id).subscribe({
      next: () => {
        this.savedJobs = this.savedJobs.filter(j => this.getJobId(j) !== id);
        this.toast.info(`"${job.title}" removed from saved jobs.`);
      },
      error: () => this.toast.error('Could not remove job.')
    });
  }

  applyToJob(job: any): void {
    const id = this.getJobId(job);
    if (!id || this.applyingIds.has(id)) return;
    this.applyingIds.add(id);

    this.jobSearchService.applyToJob(id, {}).subscribe({
      next: (res) => {
        this.applyingIds.delete(id);
        if (res?.application_url) {
          this.toast.success('Application prepared! Opening external page...');
          window.open(res.application_url, '_blank', 'noopener');
        } else {
          this.toast.info(res?.message || `Status: ${res?.application_status || 'prepared'}`);
        }
      },
      error: (err) => {
        this.applyingIds.delete(id);
        this.toast.error(err?.error?.message || 'Failed to prepare application.');
      }
    });
  }
}
