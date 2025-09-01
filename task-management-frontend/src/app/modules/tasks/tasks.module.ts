import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { SharedModule } from '../../shared/shared.module';
import { TasksRoutingModule } from './tasks-routing.module';

import { TaskListComponent } from './task-list/task-list';
import { TaskDialogComponent } from './task-dialog/task-dialog';
import { TaskFormFieldsComponent } from './task-form-fields/task-form-fields';

@NgModule({
  declarations: [
    TaskListComponent,
    TaskDialogComponent,
    TaskFormFieldsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    TasksRoutingModule
  ]
})
export class TasksModule {}
