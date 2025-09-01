using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace TaskManagement.Core.Entities
{
    public class Category : BaseEntity
    {
        [Required]
        [StringLength(100, MinimumLength = 1)]
        public string Name { get; set; } = default!;
        
        [StringLength(500)]
        public string? Description { get; set; }

        [Required]
        public int UserId { get; set; }
        public virtual User User { get; set; } = default!;
        public virtual ICollection<TaskItem> Tasks { get; set; } = new List<TaskItem>();
    }
}
