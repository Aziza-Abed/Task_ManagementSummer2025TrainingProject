import { Component, Inject, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { Task, TaskStatus, TaskPriority, CreateTaskRequest, UpdateTaskRequest } from '../../../core/models/task';
import { Category } from '../../../core/models/category';
import { CategoryService } from '../../../core/services/category.service';

@Component({
  selector: 'app-task-dialog',
  templateUrl: './task-dialog.html',
  standalone: false,
  styleUrls: ['./task-dialog.scss']
})
export class TaskDialogComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  taskForm: FormGroup;
  categories$: Observable<Category[]>;
  isEditMode: boolean;
  
  
  TaskStatus = TaskStatus;
  TaskPriority = TaskPriority;
  
  
  readonly titleMaxLength = 200;
  readonly descriptionMaxLength = 1000;

  constructor(
    private fb: FormBuilder,
    private categoryService: CategoryService,
    public dialogRef: MatDialogRef<TaskDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Task
  ) {
    this.isEditMode = !!data;
    this.categories$ = this.categoryService.categories$;
    
    this.taskForm = this.createForm();
  }

  ngOnInit(): void {
    
    this.categoryService.getCategories().pipe(
      takeUntil(this.destroy$)
    ).subscribe();
    
    
    if (this.isEditMode) {
      this.populateForm();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(this.titleMaxLength)]],
      description: ['', [Validators.maxLength(this.descriptionMaxLength)]],
      status: [TaskStatus.Pending, Validators.required],
      priority: [TaskPriority.Medium, Validators.required],
      categoryId: [null],
      dueDate: [null]
    });
  }

  private populateForm(): void {
    if (this.data) {
      this.taskForm.patchValue({
        title: this.data.title,
        description: this.data.description,
        status: this.data.status,
        priority: this.data.priority,
        categoryId: this.data.categoryId,
        dueDate: this.data.dueDate ? new Date(this.data.dueDate) : null
      });
    }
  }

  onSave(): void {
    if (this.taskForm.valid) {
      const formValue = this.taskForm.value;
      const taskData: CreateTaskRequest | UpdateTaskRequest = {
        title: formValue.title.trim(),
        description: formValue.description?.trim() || undefined,
        status: formValue.status,
        priority: formValue.priority,
        categoryId: formValue.categoryId || undefined,
        dueDate: formValue.dueDate ? new Date(formValue.dueDate) : undefined
      };
      
      this.dialogRef.close(taskData);
    } else {
      this.markFormGroupTouched();
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  private markFormGroupTouched(): void {
    Object.keys(this.taskForm.controls).forEach(key => {
      const control = this.taskForm.get(key);
      if (control) {
        control.markAsTouched();
      }
    });
  }

  
  get titleControl() {
    return this.taskForm.get('title');
  }

  get descriptionControl() {
    return this.taskForm.get('description');
  }

  get statusControl() {
    return this.taskForm.get('status');
  }

  get priorityControl() {
    return this.taskForm.get('priority');
  }

  get categoryControl() {
    return this.taskForm.get('categoryId');
  }

  get dueDateControl() {
    return this.taskForm.get('dueDate');
  }

  
  getErrorMessage(controlName: string): string {
    const control = this.taskForm.get(controlName);
    if (!control || !control.errors || !control.touched) {
      return '';
    }

    if (control.errors['required']) {
      return `${this.getFieldLabel(controlName)} is required`;
    }
    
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