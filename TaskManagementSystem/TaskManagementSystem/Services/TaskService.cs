using AutoMapper;
using TaskManagement.API.Models.Tasks;
using TaskManagement.API.Models.ViewModels;
using TaskManagement.Core.Entities;
using TaskManagement.Infrastructure.Data;
using TaskManagementCore.Interfaces;

namespace TaskManagement.API.Services
{
    public class TaskService : ITaskService
    {
        private readonly ITaskRepository _tasks;
        private readonly ICategoryRepository _categories;
        private readonly ICurrentUserService _currentUser;
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public TaskService(
            ITaskRepository tasks,
            ICategoryRepository categories,
            ICurrentUserService currentUser,
            ApplicationDbContext context,
            IMapper mapper)
        {
            _tasks = tasks;
            _categories = categories;
            _currentUser = currentUser;
            _context = context;
            _mapper = mapper;
        }

        public async Task<IEnumerable<TaskViewModel>> GetUserTasksAsync(TaskFilterRequest filters)
        {
            
            var tasks = await _tasks.GetUserTasksWithFiltersAsync(
                _currentUser.UserId,
                filters.Status,
                filters.Priority,
                filters.CategoryId,
                filters.Search,
                filters.SortBy,
                filters.SortDescending);

            return tasks.Select(t => _mapper.Map<TaskViewModel>(t));
        }

        public async Task<TaskViewModel?> GetTaskByIdAsync(int id)
        {
            var task = await _tasks.GetByIdAsync(id);
            if (task == null || task.UserId != _currentUser.UserId)
                return null;

            return _mapper.Map<TaskViewModel>(task);
        }

        public async Task<TaskViewModel> CreateTaskAsync(TaskViewModel request)
        {
            if (request.CategoryId.HasValue)
            {
                var category = await _categories.GetByIdAsync(request.CategoryId.Value);
                if (category == null)
                    throw new InvalidOperationException($"Category with ID {request.CategoryId} not found");
                if (category.UserId != _currentUser.UserId)
                    throw new InvalidOperationException($"Access denied to category with ID {request.CategoryId}");
            }

            var task = _mapper.Map<TaskItem>(request);
            task.UserId = _currentUser.UserId;
            task.Status = Core.Enums.TaskStatus.Pending;

            await _tasks.AddAsync(task);
            await _context.SaveChangesAsync();

            return _mapper.Map<TaskViewModel>(task);
        }

        public async Task<TaskViewModel?> UpdateTaskAsync(int id, TaskViewModel request)
        {
            var task = await _tasks.GetByIdAsync(id);
            if (task == null || task.UserId != _currentUser.UserId)
                return null;

            if (request.CategoryId.HasValue)
            {
                var category = await _categories.GetByIdAsync(request.CategoryId.Value);
                if (category == null)
                    throw new InvalidOperationException($"Category with ID {request.CategoryId} not found");
                if (category.UserId != _currentUser.UserId)
                    throw new InvalidOperationException($"Access denied to category with ID {request.CategoryId}");
            }

            _mapper.Map(request, task);

            await _context.SaveChangesAsync();
            return _mapper.Map<TaskViewModel>(task);
        }

        public async Task<bool> DeleteTaskAsync(int id)
        {
            var task = await _tasks.GetByIdAsync(id);
            if (task == null || task.UserId != _currentUser.UserId)
                return false;

            _tasks.Remove(task);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<TaskViewModel?> UpdateTaskStatusAsync(int id, Core.Enums.TaskStatus status)
        {
            var task = await _tasks.GetByIdAsync(id);
            if (task == null || task.UserId != _currentUser.UserId)
                return null;

            task.Status = status;

            await _context.SaveChangesAsync();
            return _mapper.Map<TaskViewModel>(task);
        }
    }
}
