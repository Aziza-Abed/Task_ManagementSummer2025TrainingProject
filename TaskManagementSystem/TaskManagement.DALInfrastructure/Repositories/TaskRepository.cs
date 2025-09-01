using Microsoft.EntityFrameworkCore;
using TaskManagement.Core.Entities;
using TaskManagement.Core.Enums;
using TaskManagement.Infrastructure.Data;
using TaskManagementCore.Interfaces;
using TaskStatus = TaskManagement.Core.Enums.TaskStatus;

namespace TaskManagement.Infrastructure.Repositories
{
    public class TaskRepository : BaseRepository<TaskItem>, ITaskRepository
    {
        public TaskRepository(ApplicationDbContext context) : base(context) { }

        
        public override async Task<TaskItem?> GetByIdAsync(int id)
        {
            return await _db.Include(t => t.Category)
                           .FirstOrDefaultAsync(t => t.Id == id);
        }

        
        public async Task<List<TaskItem>> GetUserTasksAsync(int userId)
        {
            return await _db.Include(t => t.Category)
                           .Where(t => t.UserId == userId)
                           .OrderByDescending(t => t.CreatedAt)
                           .ToListAsync();
        }

        
        public async Task<List<TaskItem>> GetUserTasksWithFiltersAsync(
            int userId,
            TaskStatus? status = null,
            TaskPriority? priority = null,
            int? categoryId = null,
            string? search = null,
            string? sortBy = null,
            bool sortDescending = true)
        {
            var query = _db.Include(t => t.Category).Where(t => t.UserId == userId);

            
            if (status.HasValue)
            {
                query = query.Where(t => t.Status == status.Value);
            }

            if (priority.HasValue)
            {
                query = query.Where(t => t.Priority == priority.Value);
            }

            if (categoryId.HasValue)
            {
                query = query.Where(t => t.CategoryId == categoryId.Value);
            }

            if (!string.IsNullOrWhiteSpace(search))
            {
                var searchLower = search.ToLower();
                query = query.Where(t => t.Title.ToLower().Contains(searchLower) ||
                                       (t.Description != null && t.Description.ToLower().Contains(searchLower)));
            }

            
            if (!string.IsNullOrWhiteSpace(sortBy))
            {
                switch (sortBy.Trim().ToLower())
                {
                    case "title":
                        query = sortDescending ? query.OrderByDescending(t => t.Title) : query.OrderBy(t => t.Title);
                        break;
                    case "updatedat":
                        query = sortDescending ? query.OrderByDescending(t => t.UpdatedAt) : query.OrderBy(t => t.UpdatedAt);
                        break;
                    case "duedate":
                        query = sortDescending ? query.OrderByDescending(t => t.DueDate) : query.OrderBy(t => t.DueDate);
                        break;
                    case "priority":
                        query = sortDescending ? query.OrderByDescending(t => t.Priority) : query.OrderBy(t => t.Priority);
                        break;
                    case "status":
                        query = sortDescending ? query.OrderByDescending(t => t.Status) : query.OrderBy(t => t.Status);
                        break;
                    case "category":
                    case "categoryname":
                        query = sortDescending
                            ? query.OrderByDescending(t => t.Category != null ? t.Category.Name : null)
                            : query.OrderBy(t => t.Category != null ? t.Category.Name : null);
                        break;
                    default:
                        query = sortDescending ? query.OrderByDescending(t => t.CreatedAt) : query.OrderBy(t => t.CreatedAt);
                        break;
                }
            }
            else
            {
                query = sortDescending ? query.OrderByDescending(t => t.CreatedAt) : query.OrderBy(t => t.CreatedAt);
            }

            return await query.ToListAsync();
        }

        
        public async Task<List<TaskItem>> GetTasksByCategoryAsync(int categoryId)
        {
            return await _db.Include(t => t.Category)
                           .Where(t => t.CategoryId == categoryId)
                           .ToListAsync();
        }

        
        public async Task<List<TaskItem>> GetOverdueTasksAsync(int userId)
        {
            var currentTime = DateTime.UtcNow;
            
            return await _db.Include(t => t.Category)
                           .Where(t => t.UserId == userId &&
                                     t.DueDate.HasValue &&
                                     t.DueDate.Value < currentTime &&
                                     t.Status != TaskStatus.Completed)
                           .ToListAsync();
        }

        
        public async Task<List<TaskItem>> GetTasksByStatusAsync(int userId, TaskStatus status)
        {
            return await _db.Include(t => t.Category)
                           .Where(t => t.UserId == userId && t.Status == status)
                           .ToListAsync();
        }

        
        public async Task<int> GetTaskCountByStatusAsync(int userId, TaskStatus status)
        {
            return await _db.CountAsync(t => t.UserId == userId && t.Status == status);
        }
    }
}
