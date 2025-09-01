import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { SharedModule } from '../../shared/shared.module';
import { CategoriesRoutingModule } from './categories-routing.module';

import { CategoryListComponent } from './category-list/category-list';
import { CategoryFormComponent } from './category-form/category-form';

@NgModule({
  declarations: [
    CategoryListComponent,
    CategoryFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    SharedModule,
    CategoriesRoutingModule
  ]
})
export class CategoriesModule {}
