import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Observable } from 'rxjs';
import { Category } from '../../../core/models/category';
import { TaskPriority, TaskStatus } from '../../../core/models/task';

@Component({
  selector: 'app-task-form-fields',
  templateUrl: './task-form-fields.html',
  standalone: false,
  styleUrls: ['./task-form-fields.scss']
})
export class TaskFormFieldsComponent {
  @Input() form!: FormGroup;
  @Input() categories$!: Observable<Category[]>;

  readonly titleMaxLength = 200;
  readonly descriptionMaxLength = 1000;

  TaskStatus = TaskStatus;
  TaskPriority = TaskPriority;

  get titleControl() { return this.form.get('title'); }
  get descriptionControl() { return this.form.get('description'); }
  get statusControl() { return this.form.get('status'); }
  get priorityControl() { return this.form.get('priority'); }
  get categoryControl() { return this.form.get('categoryId'); }
  get dueDateControl() { return this.form.get('dueDate'); }

  getErrorMessage(controlName: string): string {
    const control = this.form.get(controlName);
    if (!control || !control.errors || !control.touched) return '';
    if (control.errors['required']) return `${this.getFieldLabel(controlName)} is required`;
    if (control.errors['maxlength']) {
      const maxLength = control.errors['maxlength'].requiredLength;
      return `${this.getFieldLabel(controlName)} cannot exceed ${maxLength} characters`;
    }
    return 'Invalid input';
  }

  private getFieldLabel(controlName: string): string {
    const labels: { [key: string]: string } = {
      title: 'Title',
      description: 'Description',
      status: 'Status',
      priority: 'Priority',
      categoryId: 'Category',
      dueDate: 'Due Date'
    };
    return labels[controlName] || controlName;
  }

  getPriorityIcon(priority: TaskPriority): string {
    switch (priority) {
      case TaskPriority.Urgent: return 'priority_high';
      case TaskPriority.High: return 'keyboard_arrow_up';
      case TaskPriority.Medium: return 'drag_handle';
      case TaskPriority.Low: return 'keyboard_arrow_down';
      default: return 'help_outline';
    }
  }

  getPriorityColor(priority: TaskPriority): string {
    switch (priority) {
      case TaskPriority.Urgent: return '#f44336';
      case TaskPriority.High: return '#ff9800';
      case TaskPriority.Medium: return '#2196f3';
      case TaskPriority.Low: return '#4caf50';
      default: return '#757575';
    }
  }
}

