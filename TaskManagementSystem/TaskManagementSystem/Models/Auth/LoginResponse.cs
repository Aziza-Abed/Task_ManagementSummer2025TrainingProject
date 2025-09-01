using TaskManagement.API.Models.ViewModels;

namespace TaskManagement.API.Models.Auth
{
    public class LoginResponse
    {
        public string Token { get; set; } = default!;
        public DateTime ExpiresAt { get; set; }
        public UserViewModel User { get; set; } = default!;
    }
}
