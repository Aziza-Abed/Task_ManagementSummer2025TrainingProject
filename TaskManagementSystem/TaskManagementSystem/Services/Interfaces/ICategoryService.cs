using TaskManagement.API.Models.ViewModels;

namespace TaskManagement.API.Services
{
    public interface ICategoryService
    {
        Task<IEnumerable<CategoryViewModel>> GetUserCategoriesAsync();
        Task<CategoryViewModel?> GetCategoryByIdAsync(int id);
        Task<CategoryViewModel> CreateCategoryAsync(CategoryViewModel request);
        Task<CategoryViewModel?> UpdateCategoryAsync(int id, CategoryViewModel request);
        Task<bool> DeleteCategoryAsync(int id);
    }
}
