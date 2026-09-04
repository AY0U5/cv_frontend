import { Component } from '@angular/core';
import {TranslateService} from "@ngx-translate/core";
import {ThemeService} from "../../shared/services/theme.service";

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  currentLang: string = 'fr';

  constructor(
    private translate: TranslateService,
    public themeService: ThemeService
  ) {
    this.translate.setDefaultLang('fr');
    this.translate.use('fr');
    this.currentLang = this.translate.currentLang || 'fr';
  }

  switchLang(lang: string): void {
    this.currentLang = lang;
    this.translate.use(lang);
  }
}
