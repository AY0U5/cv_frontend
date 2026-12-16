import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject } from 'rxjs';

/**
 * Shared service that persists sidebar state across authenticated routes.
 * This avoids each page re-declaring isSidebarCollapsed / isMobileMenuOpen locally
 * and having the state reset on every navigation.
 */
@Injectable({ providedIn: 'root' })
export class LayoutService {
  private readonly COLLAPSED_KEY = 'sidebar_collapsed';

  private _collapsed: boolean;
  private mobileOpenSubject = new BehaviorSubject<boolean>(false);

  readonly isMobileOpen$ = this.mobileOpenSubject.asObservable();

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    // Restore persisted state from localStorage (SSR-safe)
    if (isPlatformBrowser(this.platformId)) {
      this._collapsed = localStorage.getItem(this.COLLAPSED_KEY) === 'true';
    } else {
      this._collapsed = false;
    }
  }

  get isCollapsed(): boolean {
    return this._collapsed;
  }

  get isMobileOpen(): boolean {
    return this.mobileOpenSubject.value;
  }

  toggleCollapse(): void {
    this._collapsed = !this._collapsed;
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.COLLAPSED_KEY, String(this._collapsed));
    }
  }

  openMobile(): void {
    this.mobileOpenSubject.next(true);
  }

  closeMobile(): void {
    this.mobileOpenSubject.next(false);
  }
}
