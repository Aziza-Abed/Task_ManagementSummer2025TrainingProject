

using System.ComponentModel.DataAnnotations;
using TaskManagement.API.Validation;
using TaskManagement.Core.Enums;
using TaskStatus = TaskManagement.Core.Enums.TaskStatus;

namespace TaskManagement.API.Models.ViewModels
{
    
    
    
    
    public class TaskViewModel
    {
        public int Id { get; set; }
        
        [Required, StringLength(200)]
        [Display(Name = "Task Title")]
        public string Title { get; set; } = default!;
        
        [StringLength(2000)]
        [Display(Name = "Description")]
        public string? Description { get; set; }
        
        [Display(Name = "Due Date")]
        [DataType(DataType.Date)]
        [FutureDate(AllowToday = true)]
        public DateTime? DueDate { get; set; }
        
        [Required]
        [Display(Name = "Priority")]
        public TaskPriority Priority { get; set; } = TaskPriority.Medium;
        
        [Required]
        [Display(Name = "Status")]
        public TaskStatus Status { get; set; } = TaskStatus.Pending;
        
        [Display(Name = "Category")]
        [Range(1, int.MaxValue, ErrorMessage = "Please select a valid category")]
        public int? CategoryId { get; set; }
        
        public string? CategoryName { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        
        
        public string FormattedDueDate => DueDate?.ToString("MMM dd, yyyy") ?? "No due date";
        public string FormattedCreatedAt => CreatedAt.ToString("MMM dd, yyyy HH:mm");
        public string FormattedUpdatedAt => UpdatedAt.ToString("MMM dd, yyyy HH:mm");
        
        public string PriorityBadgeClass => Priority switch
        {
            TaskPriority.Urgent => "badge bg-danger",
            TaskPriority.High => "badge bg-warning", 
            TaskPriority.Medium => "badge bg-info",
            TaskPriority.Low => "badge bg-secondary",
            _ => "badge bg-secondary"
        };
        
        public string StatusBadgeClass => Status switch
        {
            TaskStatus.Completed => "badge bg-success",
            TaskStatus.InProgress => "badge bg-primary",
            TaskStatus.Pending => "badge bg-warning", 
            TaskStatus.Cancelled => "badge bg-danger",
            _ => "badge bg-secondary"
        };
        
        public bool IsOverdue => DueDate.HasValue && DueDate.Value.Date < DateTime.Today && Status != TaskStatus.Completed;
        public string OverdueBadge => IsOverdue ? "badge bg-danger" : "";
        public int DaysUntilDue => DueDate.HasValue ? (DueDate.Value.Date - DateTime.Today).Days : 0;
    }
}