using System.Security.Claims;

namespace TaskManagement.API.Services
{
    public class CurrentUserService : ICurrentUserService
    {
        private readonly IHttpContextAccessor _ctx;
        public CurrentUserService(IHttpContextAccessor ctx) => _ctx = ctx;

        public int UserId
        {
            get
            {
                var claim = _ctx.HttpContext?.User?.FindFirst(ClaimTypes.NameIdentifier);
                if (claim == null) 
                    throw new UnauthorizedAccessException("User not authenticated");
                
                if (!int.TryParse(claim.Value, out var userId))
                    throw new UnauthorizedAccessException("Invalid user ID format");
                    
                return userId;
            }
        }

        public string Username =>
            _ctx.HttpContext?.User?.Identity?.Name
            ?? _ctx.HttpContext?.User?.FindFirst(ClaimTypes.Name)?.Value
            ?? throw new UnauthorizedAccessException("User not authenticated");

        public bool IsAuthenticated => _ctx.HttpContext?.User?.Identity?.IsAuthenticated ?? false;
    }
}

