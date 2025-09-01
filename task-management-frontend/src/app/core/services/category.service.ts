import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Category, CreateCategoryRequest, UpdateCategoryRequest } from '../models/category';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private apiUrl = `${environment.apiUrl}/CategoriesApi`;
  private categoriesSubject = new BehaviorSubject<Category[]>([]);
  public categories$ = this.categoriesSubject.asObservable();

  
  private readonly categoryColors = [
    '#2196F3', '#4CAF50', '#FF9800', '#E91E63', '#9C27B0',
    '#3F51B5', '#00BCD4', '#8BC34A', '#FFC107', '#F44336',
    '#607D8B', '#795548', '#9E9E9E', '#673AB7', '#009688'
  ];

  constructor(private http: HttpClient) {}

  
  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(this.apiUrl).pipe(
      map(categories => categories.map(category => ({
        ...category,
        createdAt: new Date(category.createdAt),
        updatedAt: new Date(category.updatedAt)
      }))),
      tap(categories => this.categoriesSubject.next(categories)),
      catchError(this.handleError<Category[]>('getCategories', []))
    );
  }

  
  getCategoryById(id: number): Observable<Category> {
    return this.http.get<Category>(`${this.apiUrl}/${id}`).pipe(
      map(category => ({
        ...category,
        createdAt: new Date(category.createdAt),
        updatedAt: new Date(category.updatedAt)
      })),
      catchError(this.handleError<Category>('getCategoryById'))
    );
  }

  
  createCategory(categoryData: CreateCategoryRequest): Observable<Category> {
    return this.http.post<Category>(this.apiUrl, categoryData).pipe(
      map(category => ({
        ...category,
        createdAt: new Date(category.createdAt),
        updatedAt: new Date(category.updatedAt)
      })),
      tap(category => {
        const currentCategories = this.categoriesSubject.value;
        this.categoriesSubject.next([...currentCategories, category]);
      }),
      catchError(this.handleError<Category>('createCategory'))
    );
  }

  
  updateCategory(id: number, categoryData: UpdateCategoryRequest): Observable<Category> {
    return this.http.put<Category>(`${this.apiUrl}/${id}`, categoryData).pipe(
      map(category => ({
        ...category,
        createdAt: new Date(category.createdAt),
        updatedAt: new Date(category.updatedAt)
      })),
      tap(updatedCategory => {
        const currentCategories = this.categoriesSubject.value;
        const index = currentCategories.findIndex(c => c.id === id);
        if (index !== -1) {
          currentCategories[index] = updatedCategory;
          this.categoriesSubject.next([...currentCategories]);
        }
      }),
      catchError(this.handleError<Category>('updateCategory'))
    );
  }

  
  deleteCategory(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        const currentCategories = this.categoriesSubject.value;
        this.categoriesSubject.next(currentCategories.filter(c => c.id !== id));
      }),
      catchError(this.handleError<void>('deleteCategory'))
    );
  }

  
  getAvailableColors(): string[] {
    return this.categoryColors;
  }

  
  getRandomColor(): string {
    const usedColors = this.categoriesSubject.value.map(c => c.color);
    const availableColors = this.categoryColors.filter(color => !usedColors.includes(color));
    
    if (availableColors.length === 0) {
      return this.categoryColors[Math.floor(Math.random() * this.categoryColors.length)];
    }
    
    return availableColors[Math.floor(Math.random() * availableColors.length)];
  }

  
  searchCategories(query: string): Observable<Category[]> {
    return this.categories$.pipe(
      map(categories => categories.filter(category =>
        category.name.toLowerCase().includes(query.toLowerCase()) ||
        (category.description && category.description.toLowerCase().includes(query.toLowerCase()))
      ))
    );
  }

  
  getCategoryStatistics(): Observable<any> {
    return this.categories$.pipe(
      map(categories => ({
        total: categories.length,
        mostUsed: categories.reduce((prev, current) => 
          prev.id > current.id ? prev : current, categories[0] || null
        ),
        colors: categories.map(c => c.color)
      }))
    );
  }

  
  refreshCategories(): void {
    this.getCategories().subscribe();
  }

  
  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      console.error(`${operation} failed:`, error);
      throw error;
    };
  }
}
