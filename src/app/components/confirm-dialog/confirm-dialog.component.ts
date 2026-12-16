import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.component.html'
})
export class ConfirmDialogComponent {
  @Input() open: boolean = false;
  @Input() title: string = 'Confirm action';
  @Input() message: string = 'Are you sure you want to proceed? This action cannot be undone.';
  @Input() confirmLabel: string = 'Confirm';
  @Input() cancelLabel: string = 'Cancel';
  @Input() variant: 'danger' | 'primary' = 'danger';
  @Input() isLoading: boolean = false;

  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  onConfirm(event?: Event): void {
    event?.stopPropagation();
    if (!this.isLoading) {
      this.confirmed.emit();
    }
  }

  onCancel(event?: Event): void {
    event?.stopPropagation();
    if (!this.isLoading) {
      this.cancelled.emit();
    }
  }
}
