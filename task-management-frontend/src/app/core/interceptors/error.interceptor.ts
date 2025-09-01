import { Injectable, inject } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  private snackBar = inject(MatSnackBar);
  private router = inject(Router);

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        let errorMessage = this.getErrorMessage(error);
        
        
        switch (error.status) {
          case 0:
            errorMessage = 'Network connection failed. Please check your internet connection.';
            this.showErrorSnackBar(errorMessage);
            break;
            
          case 400:
            errorMessage = error.error?.message || 'Bad request. Please check your input.';
            this.showErrorSnackBar(errorMessage);
            break;
            
          case 401:
            errorMessage = 'Authentication failed. Please log in again.';
            
            break;
            
          case 403:
            errorMessage = 'Access denied. You don\'t have permission to perform this action.';
            this.showErrorSnackBar(errorMessage);
            break;
            
          case 404:
            errorMessage = 'The requested resource was not found.';
            this.showErrorSnackBar(errorMessage);
            break;
            
          case 409:
            errorMessage = error.error?.message || 'A conflict occurred. Please try again.';
            this.showErrorSnackBar(errorMessage);
            break;
            
          case 422:
            errorMessage = this.handleValidationErrors(error);
            this.showErrorSnackBar(errorMessage);
            break;
            
          case 429:
            errorMessage = 'Too many requests. Please wait a moment and try again.';
            this.showErrorSnackBar(errorMessage);
            break;
            
          case 500:
            errorMessage = 'Internal server error. Please try again later.';
            this.showErrorSnackBar(errorMessage);
            break;
            
          case 502:
          case 503:
          case 504:
            errorMessage = 'Service temporarily unavailable. Please try again later.';
            this.showErrorSnackBar(errorMessage);
            break;
            
          default:
            if (error.status >= 400 && error.status < 500) {
              errorMessage = error.error?.message || 'Client error occurred.';
            } else if (error.status >= 500) {
              errorMessage = 'Server error occurred. Please try again later.';
            } else {
              errorMessage = 'An unexpected error occurred.';
            }
            this.showErrorSnackBar(errorMessage);
            break;
        }
        
        
        console.error('HTTP Error:', {
          status: error.status,
          statusText: error.statusText,
          url: req.url,
          method: req.method,
          error: error.error,
          message: errorMessage
        });
        
        return throwError(() => error);
      })
    );
  }

  private getErrorMessage(error: HttpErrorResponse): string {
    if (error.error?.message) {
      return error.error.message;
    }
    
    if (error.error?.errors && Array.isArray(error.error.errors)) {
      return error.error.errors.join(', ');
    }
    
    if (error.message) {
      return error.message;
    }
    
    return 'An unexpected error occurred';
  }

  private handleValidationErrors(error: HttpErrorResponse): string {
    if (error.error?.errors) {
      
      if (typeof error.error.errors === 'object') {
        const validationErrors: string[] = [];
        
        Object.keys(error.error.errors).forEach(key => {
          const fieldErrors = error.error.errors[key];
          if (Array.isArray(fieldErrors)) {
            validationErrors.push(...fieldErrors);
          } else {
            validationErrors.push(fieldErrors);
          }
        });
        
        return validationErrors.join(', ');
      }
      
      if (Array.isArray(error.error.errors)) {
        return error.error.errors.join(', ');
      }
    }
    
    return error.error?.message || 'Validation failed';
  }

  private showErrorSnackBar(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 5000,
      panelClass: ['error-snackbar'],
      horizontalPosition: 'right',
      verticalPosition: 'top'
    });
  }
}