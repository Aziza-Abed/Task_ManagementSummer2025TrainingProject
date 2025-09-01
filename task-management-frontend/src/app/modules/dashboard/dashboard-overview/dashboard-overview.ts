import { Component, OnInit, OnDestroy } from '@angular/core';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { Observable, Subject, combineLatest, of } from 'rxjs';
import { map, takeUntil, catchError } from 'rxjs/operators';
import { TaskService } from '../../../core/services/task.service';
import { CategoryService } from '../../../core/services/category.service';
import { Task, TaskStatus } from '../../../core/models/task';


interface TaskWithCategory extends Task {
  categoryName?: string;
}

@Component({
  selector: 'app-dashboard-overview',
  standalone: false,
  templateUrl: './dashboard-overview.html',
  styleUrl: './dashboard-overview.scss',
  animations: [
    trigger('cardAnimation', [
      state('in', style({ transform: 'scale(1)', opacity: 1 })),
      transition('void => *', [
        style({ transform: 'scale(0.95)', opacity: 0 }),
        animate('200ms ease-in')
      ])
    ])
  ]
})
export class DashboardOverview implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  
  totalTasks$: Observable<number> = of(0);
  completedTasks$: Observable<number> = of(0);
  pendingTasks$: Observable<number> = of(0);
  totalCategories$: Observable<number> = of(0);
  recentTasks$: Observable<TaskWithCategory[]> = of([]);

  constructor(
    private taskService: TaskService,
    private categoryService: CategoryService
  ) {}

  ngOnInit(): void {
    this.initializeDashboardData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  trackByTaskId(index: number, task: Task): number {
    return task.id;
  }

  private initializeDashboardData(): void {
    
    const tasks$ = this.taskService.getTasks().pipe(
      catchError(error => {
        console.error('Error fetching tasks:', error);
        return of([]);
      }),
      takeUntil(this.destroy$)
    );

    
    const categories$ = this.categoryService.getCategories().pipe(
      catchError(error => {
        console.error('Error fetching categories:', error);
        return of([]);
      }),
      takeUntil(this.destroy$)
    );

    
    this.totalTasks$ = tasks$.pipe(
      map(tasks => tasks.length)
    );

    this.completedTasks$ = tasks$.pipe(
      map(tasks => tasks.filter(task => task.status === TaskStatus.Completed).length)
    );

    this.pendingTasks$ = tasks$.pipe(
      map(tasks => tasks.filter(task => task.status === TaskStatus.Pending).length)
    );

    this.totalCategories$ = categories$.pipe(
      map(categories => categories.length)
    );

    
    this.recentTasks$ = combineLatest([tasks$, categories$]).pipe(
      map(([tasks, categories]) => {
        
        const tasksWithCategories = tasks.map(task => ({
          ...task,
          categoryName: task.categoryId 
            ? categories.find(cat => cat.id === task.categoryId)?.name 
            : undefined
        }));

        
        return tasksWithCategories
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 5);
      })
    );
  }
}
