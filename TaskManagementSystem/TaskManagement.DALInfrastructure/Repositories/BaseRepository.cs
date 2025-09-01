using Microsoft.EntityFrameworkCore;
using TaskManagement.Core.Entities;
using TaskManagement.Infrastructure.Data;
using TaskManagementCore.Interfaces;

namespace TaskManagement.Infrastructure.Repositories
{
    public class BaseRepository<T> : IBaseRepository<T> where T : class
    {
        protected readonly ApplicationDbContext _context;
        protected readonly DbSet<T> _db;

        public BaseRepository(ApplicationDbContext context) 
        { 
            _context = context; 
            _db = context.Set<T>(); 
        }

        
        public virtual async Task<T?> GetByIdAsync(int id) 
        {
            return await _db.FindAsync(id);
        }

        public virtual async Task<List<T>> GetAllAsync() 
        {
            return await _db.ToListAsync();
        }

        public virtual async Task AddAsync(T entity) 
        {
            await _db.AddAsync(entity);
        }

        public virtual async Task AddRangeAsync(List<T> entities) 
        {
            await _db.AddRangeAsync(entities);
        }

        public virtual void Update(T entity) 
        {
            _db.Update(entity);
        }

        public virtual void Remove(T entity) 
        {
            _db.Remove(entity);
        }

        public virtual void RemoveRange(List<T> entities) 
        {
            _db.RemoveRange(entities);
        }

        
        public virtual async Task<List<T>> GetByUserIdAsync(int userId)
        {
            
            var property = typeof(T).GetProperty("UserId");
            if (property == null)
                throw new InvalidOperationException($"{typeof(T).Name} does not have a UserId property");

            return await _db.Where(e => EF.Property<int>(e, "UserId") == userId).ToListAsync();
        }

        public virtual async Task<bool> ExistsAsync(int id)
        {
            var entity = await _db.FindAsync(id);
            return entity != null;
        }

        public virtual async Task<int> CountByUserIdAsync(int userId)
        {
            
            var property = typeof(T).GetProperty("UserId");
            if (property == null)
                throw new InvalidOperationException($"{typeof(T).Name} does not have a UserId property");

            return await _db.CountAsync(e => EF.Property<int>(e, "UserId") == userId);
        }
    }
}
