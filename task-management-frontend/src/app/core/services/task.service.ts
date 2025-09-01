import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Task, CreateTaskRequest, UpdateTaskRequest, TaskStatus, TaskPriority } from '../models/task';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private apiUrl = `${environment.apiUrl}/TasksApi`;
  private tasksSubject = new BehaviorSubject<Task[]>([]);
  public tasks$ = this.tasksSubject.asObservable();

  constructor(private http: HttpClient) {}

  
  getTasks(status?: TaskStatus, priority?: TaskPriority, categoryId?: number): Observable<Task[]> {
    let params = new HttpParams();

    if (status) {
      params = params.set('status', status);
    }
    if (priority) {
      params = params.set('priority', priority);
    }
    if (categoryId) {
      params = params.set('categoryId', categoryId.toString());
    }

    return this.http.get<Task[]>(this.apiUrl, { params }).pipe(
      map(tasks => tasks.map(task => ({
        ...task,
        createdAt: new Date(task.createdAt),
        updatedAt: new Date(task.updatedAt),
        dueDate: task.dueDate ? new Date(task.dueDate) : undefined
      }))),
      tap(tasks => this.tasksSubject.next(tasks)),
      catchError(this.handleError<Task[]>('getTasks', []))
    );
  }

  
  getTaskById(id: number): Observable<Task> {
    return this.http.get<Task>(`${this.apiUrl}/${id}`).pipe(
      map(task => ({
        ...task,
        createdAt: new Date(task.createdAt),
        updatedAt: new Date(task.updatedAt),
        dueDate: task.dueDate ? new Date(task.dueDate) : undefined
      })),
      catchError(this.handleError<Task>('getTaskById'))
    );
  }

  
  createTask(taskData: CreateTaskRequest): Observable<Task> {
    return this.http.post<Task>(this.apiUrl, taskData).pipe(
      map(task => ({
        ...task,
        createdAt: new Date(task.createdAt),
        updatedAt: new Date(task.updatedAt),
        dueDate: task.dueDate ? new Date(task.dueDate) : undefined
      })),
      tap(task => {
        const currentTasks = this.tasksSubject.value;
        this.tasksSubject.next([...currentTasks, task]);
      }),
      catchError(this.handleError<Task>('createTask'))
    );
  }

  
  updateTask(id: number, taskData: UpdateTaskRequest): Observable<Task> {
    return this.http.put<Task>(`${this.apiUrl}/${id}`, taskData).pipe(
      map(task => ({
        ...task,
        createdAt: new Date(task.createdAt),
        updatedAt: new Date(task.updatedAt),
        dueDate: task.dueDate ? new Date(task.dueDate) : undefined
      })),
      tap(updatedTask => {
        const currentTasks = this.tasksSubject.value;
        const index = currentTasks.findIndex(t => t.id === id);
        if (index !== -1) {
          currentTasks[index] = updatedTask;
          this.tasksSubject.next([...currentTasks]);
        }
      }),
      catchError(this.handleError<Task>('updateTask'))
    );
  }

  
  deleteTask(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        const currentTasks = this.tasksSubject.value;
        this.tasksSubject.next(currentTasks.filter(t => t.id !== id));
      }),
      catchError(this.handleError<void>('deleteTask'))
    );
  }

  
  updateTaskStatus(id: number, status: TaskStatus): Observable<Task> {
    return this.http.patch<Task>(`${this.apiUrl}/${id}/status`, { status }).pipe(
      map(task => ({
        ...task,
        createdAt: new Date(task.createdAt),
        updatedAt: new Date(task.updatedAt),
        dueDate: task.dueDate ? new Date(task.dueDate) : undefined
      })),
      tap(updatedTask => {
        const currentTasks = this.tasksSubject.value;
        const index = currentTasks.findIndex(t => t.id === id);
        if (index !== -1) {
          currentTasks[index] = updatedTask;
          this.tasksSubject.next([...currentTasks]);
        }
      }),
      catchError(this.handleError<Task>('updateTaskStatus'))
    );
  }

  
  toggleTaskCompletion(id: number): Observable<Task> {
    const task = this.tasksSubject.value.find(t => t.id === id);
    const newStatus = task?.status === TaskStatus.Completed ? TaskStatus.InProgress : TaskStatus.Completed;
    return this.updateTaskStatus(id, newStatus);
  }

  
  getTasksByStatus(status: TaskStatus): Observable<Task[]> {
    return this.getTasks(status);
  }

  
  getOverdueTasks(): Observable<Task[]> {
    return this.tasks$.pipe(
      map(tasks => tasks.filter(task =>
        task.dueDate &&
        new Date(task.dueDate) < new Date() &&
        task.status !== TaskStatus.Completed
      ))
    );
  }

  
  getTasksByPriority(priority: TaskPriority): Observable<Task[]> {
    return this.getTasks(undefined, priority);
  }

  
  searchTasks(query: string): Observable<Task[]> {
    return this.tasks$.pipe(
      map(tasks => tasks.filter(task =>
        task.title.toLowerCase().includes(query.toLowerCase()) ||
        (task.description && task.description.toLowerCase().includes(query.toLowerCase()))
      ))
    );
  }

  
  getTaskStatistics(): Observable<any> {
    return this.tasks$.pipe(
      map(tasks => ({
        total: tasks.length,
        completed: tasks.filter(t => t.status === TaskStatus.Completed).length,
        inProgress: tasks.filter(t => t.status === TaskStatus.InProgress).length,
        pending: tasks.filter(t => t.status === TaskStatus.Pending).length,
        overdue: tasks.filter(t =>
          t.dueDate &&
          new Date(t.dueDate) < new Date() &&
          t.status !== TaskStatus.Completed
        ).length,
        byPriority: {
          urgent: tasks.filter(t => t.priority === TaskPriority.Urgent).length,
          high: tasks.filter(t => t.priority === TaskPriority.High).length,
          medium: tasks.filter(t => t.priority === TaskPriority.Medium).length,
          low: tasks.filter(t => t.priority === TaskPriority.Low).length
        }
      }))
    );
  }

  
  refreshTasks(): void {
    this.getTasks().subscribe();
  }

  
  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      console.error(`${operation} failed:`, error);
      throw error;
    };
  }
}
