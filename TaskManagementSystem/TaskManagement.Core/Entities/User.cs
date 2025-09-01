using System.Collections.Generic;

namespace TaskManagement.Core.Entities
{
    public class User : BaseEntity
    {
        public string Username { get; set; } = default!;
        public string Email { get; set; } = default!;
        public string PasswordHash { get; set; } = default!;
        public string? ImageUrl { get; set; }
        
        public string Role { get; set; } = "User";

        public virtual ICollection<TaskItem> Tasks { get; set; } = new List<TaskItem>();
        public virtual ICollection<Category> Categories { get; set; } = new List<Category>();
    }
}
