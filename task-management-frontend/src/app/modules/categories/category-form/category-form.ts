import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CategoryService } from '../../../core/services/category.service';
import { Category, CreateCategoryRequest, UpdateCategoryRequest } from '../../../core/models/category';

@Component({
  selector: 'app-category-form',
  templateUrl: './category-form.html',
  standalone: false,
  styleUrls: ['./category-form.scss']
})
export class CategoryFormComponent implements OnInit {
  category: Partial<Category> = {};
  isEdit = false;
  errorMessage = '';

  constructor(
    private categoryService: CategoryService,
    private route: ActivatedRoute,
    public router: Router
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.categoryService.getCategoryById(+id).subscribe({
        next: (res) => this.category = res,
        error: () => this.errorMessage = 'Failed to load category'
      });
    }
  }

  onSubmit() {
    if (this.isEdit && this.category.id) {
      const updateRequest: UpdateCategoryRequest = {
        name: this.category.name?.trim() ?? '',
        description: this.category.description?.trim(),
        color: this.category.color
      };

      this.categoryService.updateCategory(this.category.id, updateRequest).subscribe({
        next: () => this.router.navigate(['/app/categories']),
        error: () => this.errorMessage = 'Failed to update category'
      });
    } else {
      const createRequest: CreateCategoryRequest = {
        name: this.category.name?.trim() ?? '',
        description: this.category.description?.trim(),
        color: this.category.color ?? '#2196f3'
      };

      this.categoryService.createCategory(createRequest).subscribe({
        next: () => this.router.navigate(['/app/categories']),
        error: () => this.errorMessage = 'Failed to create category'
      });
    }
  }
}
