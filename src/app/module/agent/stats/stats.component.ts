import { Component, OnInit } from '@angular/core';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ThemeService } from '../../../shared/services/theme.service';
import { StatsService } from '../../../shared/services/stats.service';
import { AuthService } from '../../../shared/services/auth.service';
import { CvStorageService } from '../../../shared/services/cv-storage.service';
import { LayoutService } from '../../../shared/services/layout.service';

interface RecentDoc {
  id: string;
  title: string;
  type: 'cv' | 'letter';
  date: string;
}

@Component({
  selector: 'app-stats',
  templateUrl: './stats.component.html',
  styleUrl: './stats.component.css'
})
export class StatsComponent implements OnInit {

  isLoading = true;
  dashboardData: any = null;
  user: any = null;
  greeting = 'Welcome back';

  recentDocuments: RecentDoc[] = [];

  constructor(
    public themeService: ThemeService,
    public layout: LayoutService,
    private service: StatsService,
    private authService: AuthService,
    private storageService: CvStorageService
  ) {}

  ngOnInit(): void {
    this.setGreeting();
    this.loadAll();
  }

  setGreeting(): void {
    const hour = new Date().getHours();
    if (hour < 12) this.greeting = 'Good morning';
    else if (hour < 18) this.greeting = 'Good afternoon';
    else this.greeting = 'Good evening';
  }

  get cvTotal(): number {
    return Number(this.dashboardData?.documents?.cv_total ?? 0) || 0;
  }

  get coverLetterTotal(): number {
    const docs = this.dashboardData?.documents;
    return Number(docs?.cover_letter_total ?? docs?.letter_total ?? 0) || 0;
  }

  get totalDocuments(): number {
    return this.cvTotal + this.coverLetterTotal;
  }

  get avgMatchPercent(): number {
    const score = this.dashboardData?.matching?.avg_score;
    return typeof score === 'number' && Number.isFinite(score) ? Math.round(score * 100) : 0;
  }

  get bestMatchPercent(): number {
    const score = this.dashboardData?.matching?.best_score;
    return typeof score === 'number' && Number.isFinite(score) ? Math.round(score * 100) : 0;
  }

  getMissingSkillLabel(item: any): string {
    if (typeof item === 'string') return item;
    return item?.skill || item?.name || '';
  }

  getMissingSkillCount(item: any): number | null {
    return typeof item?.count === 'number' ? item.count : null;
  }

  loadAll(): void {
    forkJoin({
      me: this.authService.getMe().pipe(catchError(() => of(null))),
      stats: this.service.getDashboardStats().pipe(catchError(() => of(null))),
      cvs: this.storageService.getCvs().pipe(catchError(() => of([]))),
      letters: this.storageService.getLetters().pipe(catchError(() => of([])))
    }).subscribe(({ me, stats, cvs, letters }) => {
      this.user = me;
      this.dashboardData = stats;
      this.buildRecentDocuments(cvs || [], letters || []);
      this.isLoading = false;
    });
  }

  private buildRecentDocuments(cvs: any[], letters: any[]): void {
    const cvItems: RecentDoc[] = (cvs as any[]).map(cv => ({
      id: cv.id,
      title: cv.filename || cv.title || 'CV',
      type: 'cv',
      date: cv.created_at || cv.date || ''
    }));

    const letterItems: RecentDoc[] = (letters as any[]).map(l => ({
      id: l.id,
      title: l.filename || l.title || 'Cover Letter',
      type: 'letter',
      date: l.created_at || l.date || ''
    }));

    // Merge, sort by date desc, take latest 5
    this.recentDocuments = [...cvItems, ...letterItems]
      .sort((a, b) => (b.date > a.date ? 1 : -1))
      .slice(0, 5);
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  }
}
