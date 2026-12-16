import { Component, OnInit } from '@angular/core';
import { JobSearchService } from '../../../shared/services/job-search.service';
import { SelectedJob } from '../../../shared/models/conversation';
import { ToastService } from '../../../shared/services/toast.service';
import { LayoutService } from '../../../shared/services/layout.service';

@Component({
  selector: 'app-jobs',
  templateUrl: './jobs.component.html'
})
export class JobsComponent implements OnInit {
  searchQuery = '';
  remoteFilter = '';
  isLoading = true;
  jobs: SelectedJob[] = [];
  totalJobs = 0;
  errorMessage = '';

  applyingJobIds = new Set<string>();
  selectedJobDetail: any = null;
  isLoadingDetail = false;

  constructor(
    private jobSearchService: JobSearchService,
    private toast: ToastService,
    public layout: LayoutService
  ) {}

  ngOnInit(): void {
    this.loadDashboardJobs();
  }

  loadDashboardJobs(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.jobSearchService.getDashboardJobs(50, 0).subscribe({
      next: (res) => {
        this.isLoading = false;
        const list: SelectedJob[] = Array.isArray(res?.jobs) ? res.jobs : (Array.isArray(res) ? res : []);
        this.jobs = list;
        this.totalJobs = typeof res?.total === 'number' ? res.total : list.length;
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Could not load matched jobs from the server.';
        this.toast.error('Failed to load jobs.');
      }
    });
  }

  get filteredJobs(): SelectedJob[] {
    const q = this.searchQuery.trim().toLowerCase();
    return this.jobs.filter(job => {
      const matchesRemote = !this.remoteFilter || (job.remote_type || '').toLowerCase() === this.remoteFilter;
      if (!matchesRemote) return false;
      if (!q) return true;
      const inTitle = (job.title || '').toLowerCase().includes(q);
      const inCompany = (job.company || '').toLowerCase().includes(q);
      const inLocation = (job.location || '').toLowerCase().includes(q);
      const inSkills = (job.skills || []).some(s => s.toLowerCase().includes(q));
      return inTitle || inCompany || inLocation || inSkills;
    });
  }

  getJobId(job: SelectedJob): string {
    return job.job_offer_id || job.id || '';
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

  saveJob(job: SelectedJob): void {
    const id = this.getJobId(job);
    if (!id) return;
    this.jobSearchService.saveFavorite(id).subscribe({
      next: () => {
        job.is_saved = true;
        this.toast.success(`"${job.title}" saved.`);
      },
      error: () => this.toast.error('Could not save job.')
    });
  }

  unsaveJob(job: SelectedJob): void {
    const id = this.getJobId(job);
    if (!id) return;
    this.jobSearchService.removeFavorite(id).subscribe({
      next: () => {
        job.is_saved = false;
        this.toast.info('Job removed from saved list.');
      },
      error: () => this.toast.error('Could not remove job.')
    });
  }

  applyToJob(job: SelectedJob): void {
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
        if (res?.application_url) {
          this.toast.success('Application prepared. Opening external link...');
          window.open(res.application_url, '_blank', 'noopener');
        } else {
          this.toast.info(res?.message || `Application status: ${job.application.status}`);
        }
      },
      error: (err) => {
        this.applyingJobIds.delete(id);
        this.toast.error(err?.error?.message || 'Failed to prepare application.');
      }
    });
  }

  openDetail(job: SelectedJob): void {
    const id = this.getJobId(job);
    if (!id) return;
    this.isLoadingDetail = true;
    this.selectedJobDetail = { job, freshness: job.freshness };

    this.jobSearchService.getJobById(id).subscribe({
      next: (detail) => {
        this.isLoadingDetail = false;
        this.selectedJobDetail = detail;
      },
      error: () => {
        this.isLoadingDetail = false;
      }
    });
  }

  closeDetail(): void {
    this.selectedJobDetail = null;
  }
}
