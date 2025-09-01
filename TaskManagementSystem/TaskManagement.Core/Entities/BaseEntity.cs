using System.ComponentModel.DataAnnotations;

namespace TaskManagement.Core.Entities
{
    public abstract class BaseEntity
    {
        public int Id { get; set; }
        
        
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        
        
        public bool IsDeleted { get; set; } = false;
        public DateTime? DeletedAt { get; set; }
    }
}
