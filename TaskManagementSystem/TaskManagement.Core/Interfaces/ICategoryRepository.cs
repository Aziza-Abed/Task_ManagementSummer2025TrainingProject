using TaskManagement.Core.Entities;

namespace TaskManagementCore.Interfaces
{
    public interface ICategoryRepository : IBaseRepository<Category>
    {
        
        Task<Category?> GetCategoryWithTasksAsync(int categoryId);
        Task<bool> CategoryNameExistsAsync(int userId, string name, int? excludeId = null);
    }
}
