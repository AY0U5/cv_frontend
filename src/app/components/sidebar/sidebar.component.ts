import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '../../shared/services/auth.service';
import { ThemeService } from '../../shared/services/theme.service';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent implements OnInit {
  @Input() isMobileOpen: boolean = false;
  @Input() isCollapsed: boolean = false;

  @Output() closeMobile = new EventEmitter<void>();
  @Output() toggleCollapse = new EventEmitter<void>();

  user: any = null;
  currentLang: string = 'fr';

  constructor(
    private service: AuthService,
    public themeService: ThemeService,
    private translate: TranslateService,
    private router: Router
  ) {
    this.currentLang = this.translate.currentLang || this.translate.defaultLang || 'fr';
  }

  ngOnInit(): void {
    this.loadUserProfile();
  }

  loadUserProfile(): void {
    this.service.getMe().subscribe({
      next: (data) => {
        this.user = data;
      },
      error: (err) => {
        console.error('Erreur lors du chargement du profil utilisateur:', err);
      }
    });
  }

  switchLang(): void {
    this.currentLang = this.currentLang === 'fr' ? 'en' : 'fr';
    this.translate.use(this.currentLang);
  }

  onCloseMobile(): void {
    this.closeMobile.emit();
  }

  onToggleCollapse(): void {
    this.toggleCollapse.emit();
  }

  logout(): void {
    localStorage.removeItem('access_token');
    this.router.navigate(['/sign-in']);
  }
}
