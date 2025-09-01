using TaskManagement.Core.Entities;

namespace TaskManagementCore.Interfaces
{
    public interface IUserRepository : IBaseRepository<User>
    {
        
        Task<User?> GetByEmailAsync(string email);
        Task<User?> GetByUsernameAsync(string username);
        Task<bool> EmailExistsAsync(string email);
        Task<bool> UsernameExistsAsync(string username);
    }
}
