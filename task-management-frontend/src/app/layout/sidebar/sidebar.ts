import { Component, EventEmitter, OnInit, OnDestroy, Output } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, Subject, combineLatest, of } from 'rxjs';
import { map, takeUntil, catchError } from 'rxjs/operators';
import { MatDialog } from '@angular/material/dialog';
import { TaskService } from '../../core/services/task.service';
import { CategoryService } from '../../core/services/category.service';
import { TaskStatus } from '../../core/models/task';
import { AuthService } from '../../core/services/auth.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog';

interface SidebarStats {
  totalTasks: number;
  completedTasks: number;
}

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.html',
  standalone: false,
  styleUrls: ['./sidebar.scss']
})
export class SidebarComponent implements OnInit, OnDestroy {
  @Output() closeSidebar = new EventEmitter<void>();
  
  private destroy$ = new Subject<void>();
  
  
  taskCount = 0;
  categoryCount = 0;
  stats$: Observable<SidebarStats> = of({ totalTasks: 0, completedTasks: 0 });

  constructor(
    private taskService: TaskService,
    private categoryService: CategoryService,
    private authService: AuthService,
    public router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.initializeSidebarData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onNavClick(): void {
    this.closeSidebar.emit();
  }

  logout(): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Confirm Logout',
        message: 'Are you sure you want to log out? You will be redirected to the login page.',
        confirmText: 'Yes, Logout',
        cancelText: 'Cancel'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.closeSidebar.emit();
        
        
        this.authService.logout()
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: () => {
              // Navigate to root, which will trigger app initialization flow
              // This will show splash screen then redirect to login
              window.location.href = '/';
            },
            error: () => {
              // Even if logout fails, clear local state and redirect
              window.location.href = '/';
            }
          });
      }
    });
  }

  private initializeSidebarData(): void {
    
    this.taskService.getTasks()
      .pipe(
        catchError(() => of([])),
        takeUntil(this.destroy$)
      )
      .subscribe(tasks => {
        this.taskCount = tasks.length;
      });

    
    this.categoryService.getCategories()
      .pipe(
        catchError(() => of([])),
        takeUntil(this.destroy$)
      )
      .subscribe(categories => {
        this.categoryCount = categories.length;
      });

    
    this.stats$ = combineLatest([
      this.taskService.getTasks().pipe(catchError(() => of([]))),
      this.categoryService.getCategories().pipe(catchError(() => of([])))
    ]).pipe(
      map(([tasks, categories]) => ({
        totalTasks: tasks.length,
        completedTasks: tasks.filter(task => task.status === TaskStatus.Completed).length
      })),
      takeUntil(this.destroy$)
    );
  }
}
