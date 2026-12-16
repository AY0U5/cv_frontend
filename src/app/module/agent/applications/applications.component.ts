import { Component, OnInit } from '@angular/core';
import { JobSearchService } from '../../../shared/services/job-search.service';
import { ToastService } from '../../../shared/services/toast.service';
import { LayoutService } from '../../../shared/services/layout.service';

@Component({
  selector: 'app-applications',
  templateUrl: './applications.component.html'
})
export class ApplicationsComponent implements OnInit {
  isLoading = true;
  applications: any[] = [];
  searchQuery = '';
  statusFilter = '';
  errorMessage = '';

  selectedApplication: any = null;
  isLoadingDetail = false;

  constructor(
    private jobSearchService: JobSearchService,
    private toast: ToastService,
    public layout: LayoutService
  ) {}

  ngOnInit(): void {
    this.loadApplications();
  }

  loadApplications(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.jobSearchService.getApplications().subscribe({
      next: (data) => {
        this.applications = Array.isArray(data) ? data : (data?.applications || []);
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Failed to load applications.';
        this.toast.error('Could not load your applications.');
      }
    });
  }

  get filteredApplications(): any[] {
    const q = this.searchQuery.trim().toLowerCase();
    return this.applications.filter(app => {
      const status = (app.status || '').toLowerCase();
      if (this.statusFilter && status !== this.statusFilter) return false;
      if (!q) return true;
      const title = (app.job_title || '').toLowerCase();
      const company = (app.company || app.company_name || '').toLowerCase();
      return title.includes(q) || company.includes(q);
    });
  }

  openDetail(app: any): void {
    this.selectedApplication = app;
    if (!app?.id) return;
    this.isLoadingDetail = true;
    this.jobSearchService.getApplicationById(app.id).subscribe({
      next: (detail) => {
        this.isLoadingDetail = false;
        this.selectedApplication = detail || app;
      },
      error: () => {
        this.isLoadingDetail = false;
      }
    });
  }

  closeDetail(): void {
    this.selectedApplication = null;
  }

  getStatusConfig(status: string): { label: string; classes: string } {
    const configs: Record<string, { label: string; classes: string }> = {
      'prepared': { label: 'Prepared', classes: 'badge-indigo' },
      'manual_required': { label: 'Manual Required', classes: 'badge-amber' },
      'requires_user_action': { label: 'Action Required', classes: 'badge-amber' },
      'duplicate': { label: 'Duplicate', classes: 'badge-neutral' },
      'failed': { label: 'Failed', classes: 'badge-rose' },
      'unavailable': { label: 'Unavailable', classes: 'badge-neutral' }
    };
    return configs[status?.toLowerCase()] || { label: status || 'Unknown', classes: 'badge-neutral' };
  }
}
