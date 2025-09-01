import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import {MatProgressSpinner} from '@angular/material/progress-spinner';

@Component({
  selector: 'app-splash-screen',
  templateUrl: './splash-screen.html',
  standalone: false,
  styleUrls: ['./splash-screen.scss']
})
export class SplashScreen implements OnInit {
  private isLoggedIn = false;
  leaving = false;
  
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.isLoggedIn = this.authService.isAuthenticated();
    
    
    const minDisplayTime = this.isLoggedIn ? 800 : 1500;

    setTimeout(() => {
      // trigger exit animation, then navigate
      this.leaving = true;
      const exitDelay = 360; // ms to allow animation to play
      setTimeout(() => {
        if (this.isLoggedIn) {
          this.router.navigate(['/app/dashboard']);
        } else {
          this.router.navigate(['/auth/login']);
        }
      }, exitDelay);
    }, minDisplayTime);
  }
  
  getStatusMessage(): string {
    if (this.isLoggedIn) {
      return 'Welcome back!';
    } else {
      return 'Stay organized. Stay productive.';
    }
  }
  
  getSubMessage(): string {
    if (this.isLoggedIn) {
      return 'Loading your dashboard...';
    } else {
      return 'Please wait while we prepare your login...';
    }
  }
}
