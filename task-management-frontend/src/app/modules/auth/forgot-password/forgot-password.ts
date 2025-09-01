import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil, finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.html',
  styleUrls: ['./forgot-password.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ForgotPassword implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  form!: FormGroup;
  errorMessage = '';
  successMessage = '';
  loading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeForm(): void {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  get email() {
    return this.form.get('email');
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.authService.forgotPassword(this.form.value.email)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: () => {
          this.successMessage = 'Password reset link has been sent to your email!';
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Failed to send reset link. Please try again.';
        }
      });
  }

  get isFormValid(): boolean {
    return this.form.valid;
  }

  get hasError(): boolean {
    return !!this.errorMessage;
  }

  get hasSuccess(): boolean {
    return !!this.successMessage;
  }
}
