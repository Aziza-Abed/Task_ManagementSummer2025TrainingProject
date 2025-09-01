import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { map, catchError, tap, filter } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { User, UserProfile, UpdateUserRequest } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = `${environment.apiUrl}/UsersApi`;

  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {}

  
  private normalizeUser(raw: any): User {
    if (!raw) return raw as User;
    const createdAt = raw.createdAt ? new Date(raw.createdAt) : undefined as any;
    const updatedAt = raw.updatedAt ? new Date(raw.updatedAt) : undefined as any;
    const profilePicture = this.toAbsoluteUrl(raw.profilePicture ?? raw.imageUrl ?? null);
    return {
      ...raw,
      profilePicture,
      createdAt: createdAt ?? raw.createdAt,
      updatedAt: updatedAt ?? raw.updatedAt,
    } as User;
  }

  private getApiOrigin(): string {
    try {
      const u = new URL(environment.apiUrl);
      return u.origin; 
    } catch {
      return window.location.origin;
    }
  }

  private toAbsoluteUrl(url: string | null | undefined): string | null {
    if (!url) return null;
    
    if (/^https?:\/\//i.test(url)) return url;
    const origin = this.getApiOrigin();
    if (url.startsWith('/')) return `${origin}${url}`;
    return `${origin}/${url}`;
  }

  
  getCurrentUserProfile(): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/me`).pipe(
      map(user => this.normalizeUser(user)),
      tap(user => this.currentUserSubject.next(user)),
      catchError(this.handleError<User>('getCurrentUserProfile'))
    );
  }

  
  updateUserProfile(userData: UpdateUserRequest): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/me`, userData).pipe(
      map(user => this.normalizeUser(user)),
      tap(user => this.currentUserSubject.next(user)),
      catchError(this.handleError<User>('updateUserProfile'))
    );
  }

  
  updateUserProfileWithImage(formData: FormData): Observable<User> {
    
    const headers = new HttpHeaders();
    headers.delete('Content-Type');

    return this.http.put<User>(`${this.apiUrl}/me/with-image`, formData, { headers }).pipe(
      map(user => ({
        ...user,
        createdAt: new Date(user.createdAt),
        updatedAt: new Date(user.updatedAt)
      })),
      tap(user => this.currentUserSubject.next(user)),
      catchError((error: HttpErrorResponse) => {
        console.error('Profile update with image failed:', error);
        let errorMessage = 'Failed to update profile';
        
        if (error.error?.message) {
          errorMessage = error.error.message;
        } else if (error.status === 413) {
          errorMessage = 'File too large. Please choose a smaller image.';
        } else if (error.status === 415) {
          errorMessage = 'Unsupported file type. Please upload a valid image file.';
        }
        
        return throwError(() => new Error(errorMessage));
      })
    );
  }

  
  uploadProfilePicture(file: File): Observable<User> {
    
    if (!this.validateImageFile(file)) {
      return throwError(() => new Error('Invalid file type. Please upload a valid image file (JPG, PNG, GIF).'));
    }

    const formData = new FormData();
    formData.append('profilePicture', file, file.name);

    
    const headers = new HttpHeaders();
    headers.delete('Content-Type');

    return this.http.post<User>(`${this.apiUrl}/me/profile-picture`, formData, { headers }).pipe(
      map(user => this.normalizeUser(user)),
      tap(user => this.currentUserSubject.next(user)),
      catchError((error: HttpErrorResponse) => {
        console.error('Profile picture upload failed:', error);
        let errorMessage = 'Failed to upload profile picture';
        
        if (error.error?.message) {
          errorMessage = error.error.message;
        } else if (error.status === 413) {
          errorMessage = 'File too large. Please choose a smaller image.';
        } else if (error.status === 415) {
          errorMessage = 'Unsupported file type. Please upload a valid image file.';
        } else if (error.status === 0) {
          errorMessage = 'Network error. Please check your connection and try again.';
        }
        
        return throwError(() => new Error(errorMessage));
      })
    );
  }

  
  deleteProfilePicture(): Observable<User> {
    return this.http.delete<User>(`${this.apiUrl}/me/profile-picture`).pipe(
      map(user => this.normalizeUser(user)),
      tap(user => this.currentUserSubject.next(user)),
      catchError(this.handleError<User>('deleteProfilePicture'))
    );
  }

  
  private validateImageFile(file: File): boolean {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    const maxSize = 5 * 1024 * 1024; 

    if (!allowedTypes.includes(file.type)) {
      return false;
    }

    if (file.size > maxSize) {
      return false;
    }

    return true;
  }

  
  getUserProfileSummary(): Observable<UserProfile> {
    return this.currentUser$.pipe(
      filter((user): user is User => user !== null), 
      map(user => ({
        id: user.id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        profilePicture: user.profilePicture
      })),
      catchError(this.handleError<UserProfile>('getUserProfileSummary'))
    );
  }

  
  changePassword(currentPassword: string, newPassword: string): Observable<void> {
    const passwordData = {
      currentPassword,
      newPassword
    };

    return this.http.post<void>(`${this.apiUrl}/me/change-password`, passwordData).pipe(
      catchError(this.handleError<void>('changePassword'))
    );
  }

  
  deleteAccount(password: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/me`, {
      body: { password }
    }).pipe(
      tap(() => this.currentUserSubject.next(null)),
      catchError(this.handleError<void>('deleteAccount'))
    );
  }

  
  getUserStatistics(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/me/statistics`).pipe(
      catchError(this.handleError<any>('getUserStatistics'))
    );
  }

  
  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  
  setCurrentUser(user: User | null): void {
    this.currentUserSubject.next(user);
  }

  
  isLoggedIn(): boolean {
    return this.currentUserSubject.value !== null;
  }

  
  getUserDisplayName(): string {
    const user = this.currentUserSubject.value;
    if (!user) return 'Guest';

    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }

    return user.username;
  }

  
  getUserInitials(): string {
    const user = this.currentUserSubject.value;
    if (!user) return 'G';

    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }

    return user.username.substring(0, 2).toUpperCase();
  }

  
  uploadProfileImage(file: File): Observable<{ profilePictureUrl: string }> {
    if (!this.validateImageFile(file)) {
      return throwError(() => new Error('Invalid file type. Please upload a valid image file (JPG, PNG, GIF, WebP).'));
    }

    const formData = new FormData();
    formData.append('image', file, file.name);

    return this.http.post<{ profilePictureUrl: string }>(`${this.apiUrl}/me/upload-image`, formData).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('Image upload failed:', error);
        let errorMessage = 'Failed to upload image';
        
        if (error.error?.message) {
          errorMessage = error.error.message;
        } else if (error.status === 413) {
          errorMessage = 'File too large. Please choose a smaller image (max 5MB).';
        } else if (error.status === 415) {
          errorMessage = 'Unsupported file type. Please upload JPG, PNG, GIF, or WebP.';
        } else if (error.status === 0) {
          errorMessage = 'Network error. Please check your connection and try again.';
        }
        
        return throwError(() => new Error(errorMessage));
      })
    );
  }

  
  clearUserData(): void {
    this.currentUserSubject.next(null);
  }

  
  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      console.error(`${operation} failed:`, error);
      throw error;
    };
  }
}
