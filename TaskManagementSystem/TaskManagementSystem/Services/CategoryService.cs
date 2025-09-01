using AutoMapper;
using Microsoft.EntityFrameworkCore;
using TaskManagement.API.Models.ViewModels;
using TaskManagement.API.Services;
using TaskManagement.Core.Entities;
using TaskManagement.Infrastructure.Data;
using TaskManagementCore.Interfaces;

namespace TaskManagement.API.Services
{
    public class CategoryService : ICategoryService
    {
        private readonly ICategoryRepository _categories;
        private readonly ICurrentUserService _currentUser;
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public CategoryService(
            ICategoryRepository categories,
            ICurrentUserService currentUser,
            ApplicationDbContext context,
            IMapper mapper)
        {
            _categories = categories;
            _currentUser = currentUser;
            _context = context;
            _mapper = mapper;
        }

        public async Task<IEnumerable<CategoryViewModel>> GetUserCategoriesAsync()
        {
            var categories = await _categories.GetByUserIdAsync(_currentUser.UserId);
            return categories.Select(c => _mapper.Map<CategoryViewModel>(c));
        }

        public async Task<CategoryViewModel?> GetCategoryByIdAsync(int id)
        {
            var category = await _categories.GetByIdAsync(id);
            if (category == null || category.UserId != _currentUser.UserId)
                return null;

            return _mapper.Map<CategoryViewModel>(category);
        }

        public async Task<CategoryViewModel> CreateCategoryAsync(CategoryViewModel request)
        {
            if (await _categories.CategoryNameExistsAsync(_currentUser.UserId, request.Name))
                throw new InvalidOperationException("Category name already exists");

            var category = _mapper.Map<Category>(request);
            category.UserId = _currentUser.UserId;

            await _categories.AddAsync(category);
            await _context.SaveChangesAsync();

            return _mapper.Map<CategoryViewModel>(category);
        }

        public async Task<CategoryViewModel?> UpdateCategoryAsync(int id, CategoryViewModel request)
        {
            var category = await _categories.GetByIdAsync(id);
            if (category == null || category.UserId != _currentUser.UserId)
                return null;

            if (await _categories.CategoryNameExistsAsync(_currentUser.UserId, request.Name, excludeId: id))
                throw new InvalidOperationException("Category name already exists");

            _mapper.Map(request, category);

            await _context.SaveChangesAsync();
            return _mapper.Map<CategoryViewModel>(category);
        }

        public async Task<bool> DeleteCategoryAsync(int id)
        {
            var category = await _categories.GetByIdAsync(id);
            if (category == null || category.UserId != _currentUser.UserId)
                return false;

            
            var tasksInCategory = await _context.Tasks
                .Where(t => t.CategoryId == id && t.UserId == _currentUser.UserId && !t.IsDeleted)
                .ToListAsync();
            
            foreach (var task in tasksInCategory)
            {
                task.CategoryId = null;
            }

            _categories.Remove(category);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
