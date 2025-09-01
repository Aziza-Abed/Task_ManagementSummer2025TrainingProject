using System.ComponentModel.DataAnnotations;

namespace TaskManagement.API.Models.ViewModels
{
    
    
    
    public class UserViewModel
    {
        public int Id { get; set; }
        
        [Required, StringLength(50, MinimumLength = 3)]
        [RegularExpression(@"^[a-zA-Z0-9_]+$", ErrorMessage = "Username can only contain letters, numbers, and underscores")]
        [Display(Name = "Username")]
        public string Username { get; set; } = default!;
        
        [Required, EmailAddress, StringLength(100)]
        [Display(Name = "Email Address")]
        public string Email { get; set; } = default!;
        
        [StringLength(500)]
        [Display(Name = "Profile Image")]
        public string? ImageUrl { get; set; }
        
        [Required, StringLength(20)]
        [RegularExpression(@"^(User)$", ErrorMessage = "Role must be 'User'")]
        [Display(Name = "Role")]
        public string Role { get; set; } = "User";
        
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        
        
        public string FormattedCreatedAt => CreatedAt.ToString("MMM dd, yyyy");
        public string FormattedUpdatedAt => UpdatedAt.ToString("MMM dd, yyyy HH:mm");
        public string RoleBadgeClass => "badge bg-secondary";
        
        public int TaskCount { get; set; }
        public int CategoryCount { get; set; }
        public string TaskCountText => TaskCount == 1 ? "1 task" : $"{TaskCount} tasks";
        public string CategoryCountText => CategoryCount == 1 ? "1 category" : $"{CategoryCount} categories";
    }
}