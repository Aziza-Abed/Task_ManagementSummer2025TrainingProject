using System.ComponentModel.DataAnnotations;
using TaskManagement.Core.Enums;
using TaskStatus = TaskManagement.Core.Enums.TaskStatus;

namespace TaskManagement.Core.Entities
{
    public class TaskItem : BaseEntity
    {
        [Required]
        [StringLength(200, MinimumLength = 1)]
        public string Title { get; set; } = default!;
        
        [StringLength(2000)]
        public string? Description { get; set; }
        
        public DateTime? DueDate { get; set; }
        
        [Required]
        public TaskPriority Priority { get; set; } = TaskPriority.Medium;
        
        [Required]
        public TaskStatus Status { get; set; } = TaskStatus.Pending;

        [Required]
        public int UserId { get; set; }
        public int? CategoryId { get; set; }

        public virtual User User { get; set; } = default!;
        public virtual Category? Category { get; set; }
    }
}
