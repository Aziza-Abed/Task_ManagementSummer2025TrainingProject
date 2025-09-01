using TaskManagement.Core.Entities;
using TaskManagement.Core.Enums;
using TaskStatus = TaskManagement.Core.Enums.TaskStatus;

namespace TaskManagementCore.Interfaces
{
    public interface ITaskRepository : IBaseRepository<TaskItem>
    {
        
        Task<List<TaskItem>> GetUserTasksAsync(int userId);
        Task<List<TaskItem>> GetUserTasksWithFiltersAsync(
            int userId,
            TaskStatus? status = null,
            TaskPriority? priority = null,
            int? categoryId = null,
            string? search = null,
            string? sortBy = null,
            bool sortDescending = true);
        Task<List<TaskItem>> GetTasksByCategoryAsync(int categoryId);
        Task<List<TaskItem>> GetOverdueTasksAsync(int userId);
        Task<List<TaskItem>> GetTasksByStatusAsync(int userId, TaskStatus status);
        Task<int> GetTaskCountByStatusAsync(int userId, TaskStatus status);
    }
}
