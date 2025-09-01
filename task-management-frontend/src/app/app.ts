import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, timer, takeUntil } from 'rxjs';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrls: ['./app.scss']
})
export class AppComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  showSplash = true;
  isLoading = true;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {

    timer(1100)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.showSplash = false;
        this.checkAuthenticationState();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private checkAuthenticationState(): void {
    const isAuthenticated = this.authService.isAuthenticated();

    if (isAuthenticated) {
      
      this.router.navigate(['/app/dashboard']);
    } else {
      
      this.router.navigate(['/auth/login']);
    }

    this.isLoading = false;
  }
}
