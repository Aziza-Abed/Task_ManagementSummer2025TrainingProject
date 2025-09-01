import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  color?: 'primary' | 'accent' | 'warn';
  icon?: string;
  confirmIcon?: string;
  showWarning?: boolean;
  warningText?: string;
  type?: 'default' | 'destructive' | 'success' | 'warning';
}

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.html',
  standalone: false,
  styleUrls: ['./confirm-dialog.scss']
})
export class ConfirmDialogComponent {
  
  constructor(
    public dialogRef: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData
  ) {
    
    this.data.confirmText = this.data.confirmText || 'Confirm';
    this.data.cancelText = this.data.cancelText || 'Cancel';
    this.data.color = this.data.color || 'primary';
  }

  onConfirm(): void {
    this.dialogRef.close(true);
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }

  getDialogClass(): string {
    return this.data.type || 'default';
  }

  getDialogIcon(): string {
    if (this.data.icon) {
      return this.data.icon;
    }

    switch (this.data.type) {
      case 'destructive':
        return 'delete';
      case 'success':
        return 'check_circle';
      case 'warning':
        return 'warning';
      default:
        return 'help_outline';
    }
  }

  getConfirmIcon(): string {
    if (this.data.confirmIcon) {
      return this.data.confirmIcon;
    }

    switch (this.data.type) {
      case 'destructive':
        return 'delete';
      case 'success':
        return 'check';
      case 'warning':
        return 'warning';
      default:
        return 'check';
    }
  }

  getConfirmButtonClass(): string {
    switch (this.data.type) {
      case 'destructive':
        return 'destructive-btn';
      case 'success':
        return 'success-btn';
      case 'warning':
        return 'warning-btn';
      default:
        return 'primary-btn';
    }
  }
}