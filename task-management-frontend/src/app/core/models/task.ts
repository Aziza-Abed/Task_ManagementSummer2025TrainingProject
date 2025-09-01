export interface Task {
  id: number;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  categoryId?: number;
  category?: Category;
  dueDate?: Date;
  createdAt: Date;
  updatedAt: Date;
  userId: number;
  isCompleted: boolean;
}

export interface CreateTaskRequest {
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  categoryId?: number;
  dueDate?: Date;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  categoryId?: number;
  dueDate?: Date;
}

export enum TaskStatus {
  Pending = 'Pending',
  InProgress = 'InProgress', 
  Completed = 'Completed',
  Cancelled = 'Cancelled'
}

export enum TaskPriority {
  Low = 'Low',
  Medium = 'Medium',
  High = 'High',
  Urgent = 'Urgent'
}

export interface Category {
  id: number;
  name: string;
  color?: string;
  description?: string;
  userId: number;
  createdAt: Date;
  updatedAt: Date;
}