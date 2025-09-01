import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { Observable, BehaviorSubject, combineLatest, Subject } from 'rxjs';
import { map, startWith, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { FormControl } from '@angular/forms';
import { trigger, transition, style, animate, query, stagger } from '@angular/animations';

import { TaskService } from '../../../core/services/task.service';
import { CategoryService } from '../../../core/services/category.service';
import { Task, TaskStatus, TaskPriority } from '../../../core/models/task';
import { Category } from '../../../core/models/category';

@Component({
  selector: 'app-task-list',
  templateUrl: './task-list.html',
  standalone: false,
  styleUrls: ['./task-list.scss'],
  animations: [
    trigger('listAnimation', [
      transition('* <=> *', [
        query(':enter', [
          style({ opacity: 0, transform: 'translateY(-15px)' }),
          stagger('50ms', animate('300ms ease-in', style({ opacity: 1, transform: 'translateY(0px)' })))
        ], { optional: true }),
        query(':leave', animate('300ms ease-out', style({ opacity: 0, transform: 'translateY(-15px)' })), { optional: true })
      ])
    ]),
    trigger('slideInOut', [
      transition(':enter', [
        style({ transform: 'translateX(-100%)', opacity: 0 }),
        animate('300ms ease-in', style({ transform: 'translateX(0%)', opacity: 1 }))
      ]),
      transition(':leave', [
        animate('300ms ease-out', style({ transform: 'translateX(100%)', opacity: 0 }))
      ])
    ]),
    trigger('fadeInOut', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('300ms ease-in', style({ opacity: 1 }))
      ]),
      transition(':leave', [
        animate('300ms ease-out', style({ opacity: 0 }))
      ])
    ])
  ]
})
export class TaskListComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  private destroy$ = new Subject<void>();

  
  tasks$!: Observable<Task[]>;
  categories$!: Observable<Category[]>;
  loading$ = new BehaviorSubject<boolean>(false);

  
  searchControl = new FormControl('');
  statusFilterControl = new FormControl('');
  priorityFilterControl = new FormControl('');
  categoryFilterControl = new FormControl('');
  dueDateFilterControl = new FormControl('');

  
  viewMode: 'list' | 'grid' | 'kanban' = 'list';
  showCompleted = true;
  compact = false;
  itemsPerPage = 10;

  
  TaskStatus = TaskStatus;
  TaskPriority = TaskPriority;

  
  filteredTasks$: Observable<Task[]>;

  
  displayedColumns: string[] = ['name', 'description', 'status', 'priority', 'category', 'dueDate', 'actions'];

  
  taskStats$: Observable<any>;

  
  private categoryNameLookup: Map<number, string> = new Map<number, string>();

  constructor(
    private taskService: TaskService,
    private categoryService: CategoryService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {
    
    this.tasks$ = this.taskService.tasks$;
    this.categories$ = this.categoryService.categories$;

    
    this.filteredTasks$ = combineLatest([
      this.tasks$,
      this.searchControl.valueChanges.pipe(startWith(''), debounceTime(300), distinctUntilChanged()),
      this.statusFilterControl.valueChanges.pipe(startWith('')),
      this.priorityFilterControl.valueChanges.pipe(startWith('')),
      this.categoryFilterControl.valueChanges.pipe(startWith('')),
      this.dueDateFilterControl.valueChanges.pipe(startWith(''))
    ]).pipe(
      map(([tasks, search, statusFilter, priorityFilter, categoryFilter, dueDateFilter]) => {
        return this.filterTasks(tasks, search || '', statusFilter || '', priorityFilter || '', categoryFilter || '', dueDateFilter || '');
      })
    );

    
    this.taskStats$ = this.taskService.getTaskStatistics();

    
    this.categories$
      .pipe(takeUntil(this.destroy$))
      .subscribe(categories => {
        this.categoryNameLookup.clear();
        categories.forEach(c => this.categoryNameLookup.set(c.id, c.name));
      });
  }

  ngOnInit(): void {
    this.loadTasks();
    this.loadCategories();

    
    
    
    
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private filterTasks(
    tasks: Task[],
    search: string,
    statusFilter: string,
    priorityFilter: string,
    categoryFilter: string,
    dueDateFilter: string
  ): Task[] {
    let filtered = [...tasks];

    
    if (search?.trim()) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(task =>
        task.title.toLowerCase().includes(searchLower) ||
        (task.description && task.description.toLowerCase().includes(searchLower))
      );
    }

    
    if (statusFilter) {
      filtered = filtered.filter(task => task.status === statusFilter);
    }

    
    if (priorityFilter) {
      filtered = filtered.filter(task => task.priority === priorityFilter);
    }

    
    if (categoryFilter) {
      filtered = filtered.filter(task => task.categoryId?.toString() === categoryFilter);
    }

    
    if (dueDateFilter) {
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const weekFromNow = new Date(today);
      weekFromNow.setDate(weekFromNow.getDate() + 7);

      switch (dueDateFilter) {
        case 'overdue':
          filtered = filtered.filter(task =>
            task.dueDate && new Date(task.dueDate) < today && task.status !== TaskStatus.Completed
          );
          break;
        case 'today':
          filtered = filtered.filter(task =>
            task.dueDate && this.isSameDay(new Date(task.dueDate), today)
          );
          break;
        case 'tomorrow':
          filtered = filtered.filter(task =>
            task.dueDate && this.isSameDay(new Date(task.dueDate), tomorrow)
          );
          break;
        case 'week':
          filtered = filtered.filter(task =>
            task.dueDate && new Date(task.dueDate) <= weekFromNow && new Date(task.dueDate) >= today
          );
          break;
      }
    }

    
    if (!this.showCompleted) {
      filtered = filtered.filter(task => task.status !== TaskStatus.Completed);
    }

    return filtered;
  }

  private isSameDay(date1: Date, date2: Date): boolean {
    return date1.getDate() === date2.getDate() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getFullYear() === date2.getFullYear();
  }

  loadTasks(): void {
    this.loading$.next(true);
    this.taskService.getTasks().subscribe({
      next: () => this.loading$.next(false),
      error: (error) => {
        this.loading$.next(false);
        this.showError('Failed to load tasks');
      }
    });
  }

  loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      error: (error) => this.showError('Failed to load categories')
    });
  }

  refreshTasks(): void {
    this.taskService.refreshTasks();
  }

  toggleTaskStatus(task: Task): void {
    this.taskService.toggleTaskCompletion(task.id).subscribe({
      next: (updatedTask) => {
        const message = updatedTask.status === TaskStatus.Completed
          ? 'Task marked as completed'
          : 'Task marked as incomplete';
        this.showSuccess(message);
      },
      error: () => this.showError('Failed to update task status')
    });
  }

  deleteTask(task: Task): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Delete Task',
        message: `Are you sure you want to delete "${task.title}"?`,
        confirmText: 'Delete',
        cancelText: 'Cancel'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.taskService.deleteTask(task.id).subscribe({
          next: () => this.showSuccess('Task deleted successfully'),
          error: () => this.showError('Failed to delete task')
        });
      }
    });
  }

  openTaskDialog(task?: Task): void {
    const dialogRef = this.dialog.open(TaskDialogComponent, {
      width: '600px',
      maxWidth: '90vw',
      data: task ? { ...task } : null
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (task) {
          this.updateTask(task.id, result);
        } else {
          this.createTask(result);
        }
      }
    });
  }

  private createTask(taskData: any): void {
    this.taskService.createTask(taskData).subscribe({
      next: () => this.showSuccess('Task created successfully'),
      error: () => this.showError('Failed to create task')
    });
  }

  private updateTask(id: number, taskData: any): void {
    this.taskService.updateTask(id, taskData).subscribe({
      next: () => this.showSuccess('Task updated successfully'),
      error: () => this.showError('Failed to update task')
    });
  }

  clearFilters(): void {
    this.searchControl.setValue('');
    this.statusFilterControl.setValue('');
    this.priorityFilterControl.setValue('');
    this.categoryFilterControl.setValue('');
    this.dueDateFilterControl.setValue('');
  }

  exportTasks(): void {
    this.filteredTasks$.pipe(takeUntil(this.destroy$)).subscribe(tasks => {
      const csvContent = this.convertToCSV(tasks);
      this.downloadCSV(csvContent, 'tasks.csv');
    });
  }

  private convertToCSV(tasks: Task[]): string {
    const headers = ['Title', 'Description', 'Status', 'Priority', 'Due Date', 'Created At'];
    const rows = tasks.map(task => [
      task.title,
      task.description || '',
      task.status,
      task.priority,
      task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '',
      new Date(task.createdAt).toLocaleDateString()
    ]);

    return [headers, ...rows].map(row => row.map(field => `"${field}"`).join(',')).join('\n');
  }

  private downloadCSV(content: string, filename: string): void {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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

  getStatusIcon(status: TaskStatus): string {
    switch (status) {
      case TaskStatus.Completed: return 'check_circle';
      case TaskStatus.InProgress: return 'schedule';
      case TaskStatus.Pending: return 'radio_button_unchecked';
      case TaskStatus.Cancelled: return 'cancel';
      default: return 'help_outline';
    }
  }

  private showSuccess(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: ['success-snackbar']
    });
  }

  private showError(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 5000,
      panelClass: ['error-snackbar']
    });
  }

  trackByTaskId(index: number, task: Task): number {
    return task.id;
  }

  
  isTaskOverdue(task: Task): boolean {
    if (!task.dueDate || task.status === TaskStatus.Completed) {
      return false;
    }
    return new Date(task.dueDate) < new Date();
  }

  
  getTasksByStatus(tasks: Task[], status: TaskStatus): Task[] {
    return tasks ? tasks.filter(t => t.status === status) : [];
  }

  
  getCategoryName(categoryId: number | undefined): string {
    if (!categoryId) return '';
    return this.categoryNameLookup.get(categoryId) || '';
  }

  /**
   * Handle keyboard navigation in table rows
   */
  onTableRowKeydown(event: KeyboardEvent, task: Task): void {
    switch (event.key) {
      case 'Enter':
      case ' ': // Space
        event.preventDefault();
        this.openTaskDialog(task);
        break;
      case 'Delete':
        event.preventDefault();
        this.deleteTask(task);
        break;
      case 'e':
      case 'E':
        if (event.ctrlKey || event.metaKey) {
          event.preventDefault();
          this.openTaskDialog(task);
        }
        break;
      case 'd':
      case 'D':
        if (event.ctrlKey || event.metaKey) {
          event.preventDefault();
          this.deleteTask(task);
        }
        break;
      case 't':
      case 'T':
        if (event.ctrlKey || event.metaKey) {
          event.preventDefault();
          this.toggleTaskStatus(task);
        }
        break;
      default:
        // Let other keys pass through
        break;
    }
  }
}


import { ConfirmDialogComponent } from '../../../shared/confirm-dialog/confirm-dialog';
import { TaskDialogComponent } from '../task-dialog/task-dialog';
