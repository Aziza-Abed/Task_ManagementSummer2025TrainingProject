# Backend Integration Checklist

This file is used to confirm Angular frontend and ASP.NET Core backend are aligned.

---

## Routes
- [x] Base URL: `https://localhost:7176/api/v1`
- [x] Auth: `/Auth/register`, `/Auth/login`
- [x] Users: `/UsersApi/me`
- [x] Categories: `/CategoriesApi` (CRUD)
- [x] Tasks: `/TasksApi` (CRUD + PATCH /{id}/status)

---

## Schemas
- [x] LoginResponse:
  ```ts
  { token: string; expiresAt: string; user: UserViewModel }
TaskStatus: Pending | InProgress | Completed | Cancelled

TaskPriority: Low | Medium | High | Urgent

Auth
JWT header: Authorization: Bearer <token>

Public endpoints: /Auth/*

Expired/invalid token → returns 401 Unauthorized

CORS & HTTPS
Angular dev URL: http://localhost:4200

Headers allowed: Authorization, Content-Type

Methods allowed: GET, POST, PUT, PATCH, DELETE, OPTIONS

Dev certificate trusted

Quick Tests
bash
Copy code
# Register
curl -k -X POST https://localhost:7176/api/v1/Auth/register \
-H "Content-Type: application/json" \
-d '{"username":"u1","email":"u1@example.com","password":"P@ssw0rd!"}'

# Login
curl -k -X POST https://localhost:7176/api/v1/Auth/login \
-H "Content-Type: application/json" \
-d '{"email":"u1@example.com","password":"P@ssw0rd!"}'

# Get current user
curl -k https://localhost:7176/api/v1/UsersApi/me \
-H "Authorization: Bearer <token>"

# Categories
curl -k https://localhost:7176/api/v1/CategoriesApi \
-H "Authorization: Bearer <token>"

# Tasks
curl -k "https://localhost:7176/api/v1/TasksApi?status=Pending" \
-H "Authorization: Bearer <token>"
Frontend Mapping
AuthService → /Auth/*

UserService → /UsersApi/me

TaskService → /TasksApi

CategoryService → /CategoriesApi

AuthInterceptor → adds token automatically
