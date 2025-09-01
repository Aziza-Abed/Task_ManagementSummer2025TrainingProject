using Microsoft.EntityFrameworkCore;
using TaskManagement.Core.Entities;
using TaskManagement.Infrastructure.Data;
using TaskManagementCore.Interfaces;

namespace TaskManagement.Infrastructure.Repositories
{
    public class CategoryRepository : BaseRepository<Category>, ICategoryRepository
    {
        public CategoryRepository(ApplicationDbContext context) : base(context) { }

        
        public override async Task<List<Category>> GetByUserIdAsync(int userId)
        {
            return await _db.Where(c => c.UserId == userId)
                           .Include(c => c.Tasks)
                           .OrderBy(c => c.Name)
                           .ToListAsync();
        }

        
        public async Task<Category?> GetCategoryWithTasksAsync(int categoryId)
        {
            return await _db.Include(c => c.Tasks)
                           .FirstOrDefaultAsync(c => c.Id == categoryId);
        }

        public async Task<bool> CategoryNameExistsAsync(int userId, string name, int? excludeId = null)
        {
            var query = _db.Where(c => c.UserId == userId && c.Name.ToLower() == name.ToLower());
            
            if (excludeId.HasValue) 
            {
                query = query.Where(c => c.Id != excludeId.Value);
            }
            
            return await query.AnyAsync();
        }
    }
}
