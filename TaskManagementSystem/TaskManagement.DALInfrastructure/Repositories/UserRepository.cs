using Microsoft.EntityFrameworkCore;
using TaskManagement.Core.Entities;
using TaskManagement.Infrastructure.Data;
using TaskManagementCore.Interfaces;

namespace TaskManagement.Infrastructure.Repositories
{
    public class UserRepository : BaseRepository<User>, IUserRepository
    {
        public UserRepository(ApplicationDbContext context) : base(context) { }

        public async Task<User?> GetByEmailAsync(string email)
            => await _db.SingleOrDefaultAsync(u => u.Email.ToLower() == email.ToLower());

        public async Task<User?> GetByUsernameAsync(string username)
            => await _db.SingleOrDefaultAsync(u => u.Username.ToLower() == username.ToLower());

        public async Task<bool> EmailExistsAsync(string email)
            => await _db.AnyAsync(u => u.Email.ToLower() == email.ToLower());

        public async Task<bool> UsernameExistsAsync(string username)
            => await _db.AnyAsync(u => u.Username.ToLower() == username.ToLower());
    }
}
