namespace TaskManagementCore.Interfaces
{
    public interface IBaseRepository<T> where T : class
    {
        
        Task<T?> GetByIdAsync(int id);
        Task<List<T>> GetAllAsync();
        Task AddAsync(T entity);
        Task AddRangeAsync(List<T> entities);
        void Update(T entity);
        void Remove(T entity);
        void RemoveRange(List<T> entities);

        
        Task<List<T>> GetByUserIdAsync(int userId);
        Task<bool> ExistsAsync(int id);
        Task<int> CountByUserIdAsync(int userId);
    }
}
