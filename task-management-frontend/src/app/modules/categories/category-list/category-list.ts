import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { CategoryService } from '../../../core/services/category.service';
import { TaskService } from '../../../core/services/task.service';
import { Category } from '../../../core/models/category';
import { Task } from '../../../core/models/task';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-category-list',
  templateUrl: './category-list.html',
  standalone: false,
  styleUrls: ['./category-list.scss']
})
export class CategoryListComponent implements OnInit, AfterViewInit {
  categories: Category[] = [];
  tasks: Task[] = [];
  loading = false;
  errorMessage = '';
  displayedColumns: string[] = ['name', 'description', 'taskCount', 'tasks', 'actions'];
  dataSource = new MatTableDataSource<Category>([]);
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private categoryService: CategoryService,
    private taskService: TaskService,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    this.loadCategories();
    this.loadTasks();
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
  }

  loadCategories() {
    this.loading = true;
    this.categoryService.getCategories().subscribe({
      next: (res) => {
        this.categories = res;
        this.dataSource.data = res;
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to load categories';
        this.loading = false;
      }
    });
  }

  loadTasks() {
    this.taskService.getTasks().subscribe({
      next: (res) => { this.tasks = res; },
      error: () => {  }
    });
  }

  deleteCategory(id: number) {
    const dialogRef = this.dialog.open<ConfirmDialogComponent, ConfirmDialogData, boolean>(
      ConfirmDialogComponent,
      {
        width: '350px',
        data: {
          title: 'Delete Category',
          message: 'Are you sure you want to delete this category?',
          confirmText: 'Delete',
          cancelText: 'Cancel',
          color: 'warn'
        }
      }
    );

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.categoryService.deleteCategory(id).subscribe({
          next: () => this.loadCategories(),
          error: () => this.errorMessage = 'Failed to delete category'
        });
      }
    });
  }

  getTaskCount(categoryId: number): number {
    return this.tasks.filter(t => t.categoryId === categoryId).length;
  }

  getTaskNames(categoryId: number): string {
    const names = this.tasks
      .filter(t => t.categoryId === categoryId)
      .map(t => t.title);
    if (names.length === 0) return '—';
    const preview = names.slice(0, 3).join(', ');
    return names.length > 3 ? preview + '…' : preview;
  }
}
