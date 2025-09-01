using TaskManagement.Core.Entities;

namespace TaskManagement.API.Services
{
    public interface IJwtTokenService
    {
        string GenerateToken(User user, TimeSpan? lifetime = null);
    }
}

