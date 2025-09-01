import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError, timer, of } from 'rxjs';
import { map, catchError, tap, switchMap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse, RegisterRequest, AuthState } from '../models/auth';
import { User } from '../models/user';
import { UserService } from './user.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/Auth`;
  private router = inject(Router);
  private userService = inject(UserService);
  
  
  private authStateSubject = new BehaviorSubject<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    loading: false,
    error: null
  });
  
  public authState$ = this.authStateSubject.asObservable();
  
  
  public currentUser$ = this.authState$.pipe(map(state => state.user));
  public isLoggedIn$ = this.authState$.pipe(map(state => state.isAuthenticated));
  public isLoading$ = this.authState$.pipe(map(state => state.loading));
  
  
  private tokenRefreshTimer: any;

  constructor(private http: HttpClient) {
    this.initializeAuth();
  }

  
  private initializeAuth(): void {
    const token = this.getStoredToken();
    let user = this.getStoredUser();
    // Normalize possible legacy imageUrl to profilePicture
    if (user && !(user as any).profilePicture && (user as any).imageUrl) {
      (user as any).profilePicture = (user as any).imageUrl;
    }
    
    if (token && user && !this.isTokenExpired(token)) {
      this.setAuthState({
        user,
        token,
        isAuthenticated: true,
        loading: false,
        error: null
      });
      
      this.userService.setCurrentUser(user);
      this.startTokenRefreshTimer();
    } else {
      this.clearStoredAuthData();
    }
  }

  
  register(registerData: RegisterRequest): Observable<void> {
    this.setLoadingState(true);
    
    return this.http.post<void>(`${this.apiUrl}/register`, registerData).pipe(
      tap(() => {
        this.setLoadingState(false);
        this.clearError();
      }),
      catchError(error => {
        this.setLoadingState(false);
        this.setError(error.error?.message || 'Registration failed');
        return throwError(() => error);
      })
    );
  }

  
  login(loginData: LoginRequest): Observable<LoginResponse> {
    this.setLoadingState(true);
    
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, loginData).pipe(
      map(response => {
        const pic = (response.user as any).profilePicture ?? (response.user as any).imageUrl ?? null;
        return ({
          ...response,
          user: {
            ...response.user,
            profilePicture: pic,
            createdAt: new Date(response.user.createdAt),
            updatedAt: new Date(response.user.updatedAt)
          }
        });
      }),
      tap(response => {
        this.handleLoginSuccess(response);
      }),
      catchError(error => {
        this.setLoadingState(false);
        this.setError(error.error?.message || 'Login failed');
        return throwError(() => error);
      })
    );
  }

  
  private handleLoginSuccess(response: LoginResponse): void {
    
    this.storeAuthData(response.token, response.user);
    
    
    this.setAuthState({
      user: response.user,
      token: response.token,
      isAuthenticated: true,
      loading: false,
      error: null
    });
    
    
    this.userService.setCurrentUser(response.user);
    
    
    this.startTokenRefreshTimer();
  }

  
  logout(): Observable<void> {
    return new Observable(observer => {
      // Option 1: Add backend logout call (uncomment if you have backend logout endpoint)
      // this.http.post(`${this.apiUrl}/logout`, {}).pipe(
      //   catchError(() => of(null)) // Continue even if backend fails
      // ).subscribe(() => {
        
        // Clear local storage
        this.clearStoredAuthData();
        
        // Update auth state
        this.setAuthState({
          user: null,
          token: null,
          isAuthenticated: false,
          loading: false,
          error: null
        });
        
        // Clear user service data
        this.userService.clearUserData();
        
        // Stop token refresh
        this.stopTokenRefreshTimer();
        
        observer.next();
        observer.complete();
      // });
    });
  }

  
  refreshToken(): Observable<LoginResponse> {
    const token = this.getStoredToken();
    
    if (!token) {
      return throwError(() => new Error('No token available'));
    }
    
    return this.http.post<LoginResponse>(`${this.apiUrl}/refresh`, { token }).pipe(
      map(response => {
        const pic = (response.user as any).profilePicture ?? (response.user as any).imageUrl ?? null;
        return ({
          ...response,
          user: {
            ...response.user,
            profilePicture: pic,
            createdAt: new Date(response.user.createdAt),
            updatedAt: new Date(response.user.updatedAt)
          }
        });
      }),
      tap(response => {
        this.handleLoginSuccess(response);
      }),
      catchError(error => {
        this.logout(); 
        return throwError(() => error);
      })
    );
  }

  
  isAuthenticated(): boolean {
    return this.authStateSubject.value.isAuthenticated;
  }

  
  getCurrentUser(): User | null {
    return this.authStateSubject.value.user;
  }

  
  getToken(): string | null {
    return this.authStateSubject.value.token;
  }

  
  hasValidToken(): boolean {
    const token = this.getStoredToken();
    return !!(token && !this.isTokenExpired(token));
  }

  
  private getStoredToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  private getStoredUser(): User | null {
    const userData = localStorage.getItem('auth_user');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        return {
          ...user,
          createdAt: new Date(user.createdAt),
          updatedAt: new Date(user.updatedAt)
        };
      } catch {
        return null;
      }
    }
    return null;
  }

  private storeAuthData(token: string, user: User): void {
    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user', JSON.stringify(user));
    localStorage.setItem('auth_expires', this.getTokenExpirationTime(token).toString());
  }

  private clearStoredAuthData(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    localStorage.removeItem('auth_expires');
  }

  
  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expirationTime = payload.exp * 1000; 
      return Date.now() >= expirationTime;
    } catch {
      return true; 
    }
  }

  private getTokenExpirationTime(token: string): number {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000; 
    } catch {
      return 0;
    }
  }

  
  private startTokenRefreshTimer(): void {
    const token = this.getStoredToken();
    if (!token) return;

    const expirationTime = this.getTokenExpirationTime(token);
    const refreshTime = expirationTime - Date.now() - (5 * 60 * 1000); 

    if (refreshTime > 0) {
      this.tokenRefreshTimer = timer(refreshTime).subscribe(() => {
        this.refreshToken().subscribe({
          next: () => {
            // token refreshed
          },
          error: (error) => {
            console.error('Token refresh failed:', error);
            this.logout();
          }
        });
      });
    }
  }

  private stopTokenRefreshTimer(): void {
    if (this.tokenRefreshTimer) {
      this.tokenRefreshTimer.unsubscribe();
      this.tokenRefreshTimer = null;
    }
  }

  
  private setAuthState(state: AuthState): void {
    this.authStateSubject.next(state);
  }

  private setLoadingState(loading: boolean): void {
    const currentState = this.authStateSubject.value;
    this.authStateSubject.next({ ...currentState, loading });
  }

  private setError(error: string): void {
    const currentState = this.authStateSubject.value;
    this.authStateSubject.next({ ...currentState, error, loading: false });
  }

  private clearError(): void {
    const currentState = this.authStateSubject.value;
    this.authStateSubject.next({ ...currentState, error: null });
  }

  
  forgotPassword(email: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/forgot-password`, { email }).pipe(
      catchError(this.handleError<void>('forgotPassword'))
    );
  }

  
  resetPassword(token: string, newPassword: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/reset-password`, { 
      token, 
      newPassword 
    }).pipe(
      catchError(this.handleError<void>('resetPassword'))
    );
  }

  
  verifyEmail(token: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/verify-email`, { token }).pipe(
      catchError(this.handleError<void>('verifyEmail'))
    );
  }

  
  resendVerificationEmail(email: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/resend-verification`, { email }).pipe(
      catchError(this.handleError<void>('resendVerificationEmail'))
    );
  }

  
  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      console.error(`${operation} failed:`, error);
      if (result !== undefined) {
        return of(result as T);
      }
      return throwError(() => error);
    };
  }
}
