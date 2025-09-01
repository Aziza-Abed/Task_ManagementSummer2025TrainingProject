# Task Management API Contract

This document describes the backend API that the Angular frontend must use.

---

## Base URL
`https://localhost:7176/api/v1`

---

## Auth
- **POST** `/Auth/register`  
  Request:
  ```json
  { "username": "string", "email": "string", "password": "string" }
Response: 200 OK | 400 BadRequest

POST /Auth/login
Request:

json
Copy code
{ "email": "string", "password": "string" }
Response:

json
Copy code
{
"token": "string",
"expiresAt": "2025-09-15T00:00:00Z",
"user": { "id": 1, "username": "u1", "email": "u1@example.com" }
}
Users
GET /UsersApi/me
→ Returns current user profile (UserViewModel)

PUT /UsersApi/me
Request:

json
Copy code
{ "username": "new name", "email": "new@email.com" }
Response: updated UserViewModel

Categories
GET /CategoriesApi
→ Returns CategoryViewModel[]

GET /CategoriesApi/{id}
→ Returns single CategoryViewModel

POST /CategoriesApi
Request:

json
Copy code
{ "name": "Work", "description": "Optional description" }
Response: CategoryViewModel

PUT /CategoriesApi/{id}
Request:

json
Copy code
{ "name": "Updated name", "description": "Updated description" }
Response: updated CategoryViewModel

DELETE /CategoriesApi/{id}
→ Response: 204 No Content

Tasks
GET /TasksApi
Optional query params:

status, priority, categoryId, dueDateFrom, dueDateTo
Response: TaskViewModel[]

GET /TasksApi/{id}
→ Returns single TaskViewModel

POST /TasksApi
Request:

json
Copy code
{
"title": "New Task",
"description": "Optional details",
"dueDate": "2025-09-20T00:00:00Z",
"priority": "High",
"categoryId": 1
}
Response: created TaskViewModel

PUT /TasksApi/{id}
Request:

json
Copy code
{ "title": "Updated title", "status": "InProgress" }
Response: updated TaskViewModel

DELETE /TasksApi/{id}
→ Response: 204 No Content

PATCH /TasksApi/{id}/status
Request:

json
Copy code
{ "status": "Completed" }
Response: updated TaskViewModel

Models
UserViewModel
ts
Copy code
{
id: number;
username: string;
email: string;
createdAt: string;
updatedAt: string;
role?: "User" | "Manager";
}
CategoryViewModel
ts
Copy code
{
id: number;
name: string;
description?: string;
taskCount: number;
createdAt: string;
updatedAt: string;
}
TaskViewModel
ts
Copy code
{
id: number;
title: string;
description?: string;
dueDate?: string;
priority: "Low" | "Medium" | "High" | "Urgent";
status: "Pending" | "InProgress" | "Completed" | "Cancelled";
categoryId?: number;
categoryName?: string;
createdAt: string;
updatedAt: string;
}
Error Response Shape
json
Copy code
{
"message": "string",
"errors": {
"fieldName": ["error1", "error2"]
}
}
Security
All endpoints except /Auth/* require:
Authorization: Bearer <token>

CORS must allow Angular dev origin: http://localhost:4200
