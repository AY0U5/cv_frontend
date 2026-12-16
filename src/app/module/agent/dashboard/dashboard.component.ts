import { Component, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { ThemeService } from '../../../shared/services/theme.service';
import { LayoutService } from '../../../shared/services/layout.service';
import { JobSearchService } from '../../../shared/services/job-search.service';
import { ConversationStateService } from '../../../shared/services/conversation-state.service';
import { SelectedJob } from '../../../shared/models/conversation';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit, OnDestroy {
  currentLang: string = 'fr';
  isHistoryOpen: boolean = true;

  displayedJobs: SelectedJob[] = [];
  isLoadingJobs: boolean = false;
  private activeConversationId: string | null = null;
  private convSub?: Subscription;

  constructor(
    private translate: TranslateService,
    public themeService: ThemeService,
    public layout: LayoutService,
    private jobSearchService: JobSearchService,
    private convState: ConversationStateService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.translate.setDefaultLang('fr');
    this.translate.use('fr');
    this.currentLang = this.translate.currentLang || 'fr';
  }

  ngOnInit(): void {
    this.convSub = this.convState.activeConversation$.subscribe(conv => {
      const nextId = conv?.id || null;
      const changed = nextId !== this.activeConversationId;
      this.activeConversationId = nextId;

      if (conv) {
        // Check if any assistant message in this session holds jobs_found
        const msgJobs = [...(conv.messages || [])]
          .reverse()
          .find(m => m.jobs_found && m.jobs_found.length > 0)?.jobs_found;

        if (msgJobs && msgJobs.length > 0) {
          this.displayedJobs = msgJobs;
        } else if (changed && isPlatformBrowser(this.platformId)) {
          this.refreshDashboardJobs();
        }
      } else {
        this.displayedJobs = [];
      }
    });

    if (isPlatformBrowser(this.platformId)) {
      this.refreshDashboardJobs();
    }
  }

  ngOnDestroy(): void {
    this.convSub?.unsubscribe();
  }

  toggleHistory(): void {
    this.isHistoryOpen = !this.isHistoryOpen;
  }

  switchLang(lang: string): void {
    this.currentLang = lang;
    this.translate.use(lang);
  }

  onJobsFound(jobs: SelectedJob[]): void {
    if (jobs && jobs.length > 0) {
      this.displayedJobs = jobs;
    }
    this.refreshDashboardJobs();
  }

  refreshDashboardJobs(): void {
    this.isLoadingJobs = this.displayedJobs.length === 0;
    this.jobSearchService.getDashboardJobs(20, 0).subscribe({
      next: (res) => {
        this.isLoadingJobs = false;
        const allJobs: SelectedJob[] = Array.isArray(res?.jobs) ? res.jobs : (Array.isArray(res) ? res : []);
        if (this.activeConversationId) {
          const convSpecific = allJobs.filter(j => j.conversation_id === this.activeConversationId);
          this.displayedJobs = convSpecific.length > 0 ? convSpecific : allJobs;
        } else {
          this.displayedJobs = allJobs;
        }
      },
      error: () => {
        this.isLoadingJobs = false;
      }
    });
  }
}
