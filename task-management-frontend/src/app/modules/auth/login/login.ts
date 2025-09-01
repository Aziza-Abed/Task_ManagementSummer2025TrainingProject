import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { Subject, takeUntil, finalize, debounceTime } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrls: ['./login.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoginComponent implements OnInit, OnDestroy {
  @ViewChild('errorContainer', { static: false }) errorContainer?: ElementRef;
  
  private destroy$ = new Subject<void>();

  form!: FormGroup;
  errorMessage = '';
  loading = false;
  hidePassword = true;
  private returnUrl: string | null = null;
  
  // Enhanced error tracking
  private previousErrorMessage = '';
  fieldErrors: { [key: string]: string } = {};

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.setupObservables();
    this.captureReturnUrl();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeForm(): void {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]]
    });
  }

  private setupObservables(): void {
    
    this.authService.isLoading$
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => {
        this.loading = loading;
        this.cdr.markForCheck();
      });

    // Real-time validation feedback
    this.form.valueChanges
      .pipe(
        debounceTime(300),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.updateFieldErrors();
        if (this.errorMessage) {
          this.errorMessage = ''; // Clear server errors when user starts typing
          this.cdr.markForCheck();
        }
      });
  }

  private captureReturnUrl(): void {
    this.returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.errorMessage = '';

    this.authService.login(this.form.value)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: (response) => {
          const target = this.returnUrl && this.returnUrl.startsWith('/')
            ? this.returnUrl
            : '/app/dashboard';
          this.router.navigateByUrl(target);
        },
        error: (err) => {
          this.handleLoginError(err);
        }
      });
  }

  private handleLoginError(err: any): void {
    // Enhanced error handling with specific messages
    const errorMap: { [key: string]: string } = {
      'invalid_credentials': 'Invalid email or password. Please check your credentials and try again.',
      'account_locked': 'Your account has been temporarily locked. Please try again later or contact support.',
      'email_not_verified': 'Please verify your email address before signing in.',
      'too_many_attempts': 'Too many login attempts. Please wait a few minutes before trying again.'
    };

    const errorCode = err.error?.code;
    this.errorMessage = errorMap[errorCode] || err.error?.message || 'Login failed. Please check your connection and try again.';
    
    // Focus error container for accessibility
    setTimeout(() => {
      if (this.errorContainer) {
        this.errorContainer.nativeElement.focus();
      }
    }, 100);

    this.cdr.markForCheck();
  }

  private updateFieldErrors(): void {
    this.fieldErrors = {};
    
    if (this.email?.errors && (this.email.dirty || this.email.touched)) {
      if (this.email.errors['required']) {
        this.fieldErrors['email'] = 'Email address is required to sign in';
      } else if (this.email.errors['email']) {
        this.fieldErrors['email'] = 'Please enter a valid email address';
      }
    }

    if (this.password?.errors && (this.password.dirty || this.password.touched)) {
      if (this.password.errors['required']) {
        this.fieldErrors['password'] = 'Password is required to sign in';
      } else if (this.password.errors['minlength']) {
        this.fieldErrors['password'] = 'Password must be at least 8 characters long';
      }
    }

    this.cdr.markForCheck();
  }

  togglePasswordVisibility(): void {
    this.hidePassword = !this.hidePassword;
  }

  
  get email() {
    return this.form.get('email');
  }

  get password() {
    return this.form.get('password');
  }

  get isFormValid(): boolean {
    return this.form.valid;
  }

  get hasError(): boolean {
    return !!this.errorMessage;
  }

  /**
   * Get contextual error message for better UX
   */
  getFieldErrorMessage(fieldName: string): string {
    return this.fieldErrors[fieldName] || '';
  }

  /**
   * Check if a field has errors and should display them
   */
  shouldShowFieldError(fieldName: string): boolean {
    const field = this.form.get(fieldName);
    return !!(field?.errors && (field.dirty || field.touched));
  }
}
