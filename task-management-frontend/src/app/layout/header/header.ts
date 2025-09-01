import { Component, EventEmitter, Input, OnInit, Output, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';
import { User } from '../../core/models/user';

@Component({
  selector: 'app-header',
  templateUrl: './header.html',
  standalone: false,
  styleUrls: ['./header.scss']
})
export class HeaderComponent implements OnInit, OnDestroy {
  @Input() sidenavOpened = false;
  @Output() toggleSidebar = new EventEmitter<void>();

  private destroy$ = new Subject<void>();
  
  currentUser: User | null = null;
  notificationCount = 0; 
  headerImageError = false;

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private router: Router
  ) {}

  ngOnInit(): void {
    
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        this.currentUser = user;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  logout(): void {
    this.authService.logout()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          // Navigate to root, which will trigger app initialization flow
          // This will show splash screen then redirect to login
          window.location.href = '/';
        },
        error: (error) => {
          console.error('Logout error:', error);
          // Even if logout fails, clear local state and redirect
          window.location.href = '/';
        }
      });
  }

  goToProfile(): void {
    this.router.navigate(['/app/profile']);
  }

  onHeaderImageError(): void {
    // Hide broken image and fall back to icon
    this.headerImageError = true;
  }
}
