export interface Category {
  id: number;
  name: string;
  description?: string;
  color: string;
  userId: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCategoryRequest {
  name: string;
  description?: string;
  color: string;
}

export interface UpdateCategoryRequest {
  name?: string;
  description?: string;
  color?: string;
}