import {Component, Input, Output , EventEmitter} from '@angular/core';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent {
  @Input() isMobileOpen: boolean = false;
  @Input() isCollapsed: boolean = false;

  @Output() closeMobile = new EventEmitter<void>();
  @Output() toggleCollapse = new EventEmitter<void>();

  onCloseMobile(): void {
    this.closeMobile.emit();
  }

  onToggleCollapse(): void {
    this.toggleCollapse.emit();
  }
}
