import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ThemeService } from '../../../shared/services/theme.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent {
  isMobileMenuOpen: boolean = false;
  isSidebarCollapsed: boolean = false;
  currentLang: string = 'fr';

  // Le contexte partagé avec le carousel d'offres
  activeSearchContext: any = null;

  constructor(
    private translate: TranslateService,
    public themeService: ThemeService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.translate.setDefaultLang('fr');
    this.translate.use('fr');
    this.currentLang = this.translate.currentLang || 'fr';
  }

  switchLang(lang: string): void {
    this.currentLang = lang;
    this.translate.use(lang);
  }

  // Déclenché par le ChatComponent quand l'IA a fini son analyse
  onJobsReady(context: any): void {
    this.activeSearchContext = context;
  }
}
