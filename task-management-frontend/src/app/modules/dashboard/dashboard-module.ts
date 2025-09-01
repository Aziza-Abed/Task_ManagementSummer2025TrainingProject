import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';


import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { DashboardRoutingModule } from './dashboard-routing-module';
import { DashboardOverview } from './dashboard-overview/dashboard-overview';

@NgModule({
  declarations: [
    DashboardOverview
  ],
  imports: [
    CommonModule,
    RouterModule,
    DashboardRoutingModule,
    
    
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatChipsModule,
    MatProgressSpinnerModule
  ]
})
export class DashboardModule { }
