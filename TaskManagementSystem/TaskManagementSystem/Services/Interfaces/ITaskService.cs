using TaskManagement.API.Models.Tasks;
using TaskManagement.API.Models.ViewModels;

namespace TaskManagement.API.Services
{
    public interface ITaskService
    {
        Task<IEnumerable<TaskViewModel>> GetUserTasksAsync(TaskFilterRequest filters);
        Task<TaskViewModel?> GetTaskByIdAsync(int id);
        Task<TaskViewModel> CreateTaskAsync(TaskViewModel request);
        Task<TaskViewModel?> UpdateTaskAsync(int id, TaskViewModel request);
        Task<bool> DeleteTaskAsync(int id);
        Task<TaskViewModel?> UpdateTaskStatusAsync(int id, Core.Enums.TaskStatus status);
    }
}

