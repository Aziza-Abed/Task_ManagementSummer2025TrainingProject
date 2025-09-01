using System.ComponentModel.DataAnnotations;

namespace TaskManagement.API.Models.Auth
{
    public class RegisterRequest
    {
        [Required, StringLength(50, MinimumLength = 3)]
        public string Username { get; set; } = default!;

        [Required, EmailAddress, StringLength(100)]
        public string Email { get; set; } = default!;

        [Required, MinLength(6)]
        [RegularExpression(@"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$",
         ErrorMessage = "Password must include upper, lower, and a digit")]
        public string Password { get; set; } = default!;

        
        public string? Role { get; set; } = "User";
    }
}
