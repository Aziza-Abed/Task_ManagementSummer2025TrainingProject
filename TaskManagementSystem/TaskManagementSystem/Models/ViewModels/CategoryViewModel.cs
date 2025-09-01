using System.ComponentModel.DataAnnotations;

namespace TaskManagement.API.Models.ViewModels
{
    
    
    
    public class CategoryViewModel
    {
        public int Id { get; set; }
        
        [Required, StringLength(100)]
        [Display(Name = "Category Name")]
        public string Name { get; set; } = default!;
        
        [StringLength(500)]
        [Display(Name = "Description")]
        public string? Description { get; set; }
        
        public int TaskCount { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        
        
        public string FormattedCreatedAt => CreatedAt.ToString("MMM dd, yyyy");
        public string FormattedUpdatedAt => UpdatedAt.ToString("MMM dd, yyyy HH:mm");
        public string TaskCountText => TaskCount == 1 ? "1 task" : $"{TaskCount} tasks";
        public string TaskCountBadgeClass => TaskCount switch
        {
            0 => "badge bg-light text-dark",
            <= 5 => "badge bg-info",
            <= 10 => "badge bg-warning",
            _ => "badge bg-success"
        };
    }
}