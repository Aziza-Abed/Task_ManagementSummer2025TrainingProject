using Microsoft.EntityFrameworkCore;
using TaskManagement.Core.Entities;
using Microsoft.AspNetCore.Http;

namespace TaskManagement.Infrastructure.Data
{
    public class ApplicationDbContext : DbContext
    {
        private readonly IHttpContextAccessor? _httpContextAccessor;

        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }
        
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options, IHttpContextAccessor httpContextAccessor) 
            : base(options) 
        {
            _httpContextAccessor = httpContextAccessor;
        }

        public DbSet<User> Users => Set<User>();
        public DbSet<TaskItem> Tasks => Set<TaskItem>();
        public DbSet<Category> Categories => Set<Category>();

        protected override void OnModelCreating(ModelBuilder model)
        {
            base.OnModelCreating(model);

            model.Entity<User>(e =>
            {
                e.HasKey(x => x.Id);
                e.Property(x => x.Username).IsRequired().HasMaxLength(50);
                e.Property(x => x.Email).IsRequired().HasMaxLength(100);
                e.Property(x => x.PasswordHash).IsRequired();
                e.Property(x => x.Role).HasMaxLength(20).HasDefaultValue("User");
                e.HasIndex(x => x.Email).IsUnique();
                e.HasIndex(x => x.Username).IsUnique();
            });

            model.Entity<TaskItem>(e =>
            {
                e.HasKey(x => x.Id);
                e.Property(x => x.Title).IsRequired().HasMaxLength(200);
                e.Property(x => x.Description).HasMaxLength(2000);
                e.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
                e.Property(x => x.Priority).HasConversion<string>().HasMaxLength(20);

                
                e.HasOne(x => x.User)
                    .WithMany(u => u.Tasks)
                    .HasForeignKey(x => x.UserId)
                    .OnDelete(DeleteBehavior.Restrict); 

                
                e.HasOne(x => x.Category)
                    .WithMany(c => c.Tasks)
                    .HasForeignKey(x => x.CategoryId)
                    .OnDelete(DeleteBehavior.SetNull);

                e.HasIndex(x => x.UserId);
                e.HasIndex(x => x.Status);
                e.HasIndex(x => x.Priority);
                e.HasIndex(x => x.DueDate);
            });

            model.Entity<Category>(e =>
            {
                e.HasKey(x => x.Id);
                e.Property(x => x.Name).IsRequired().HasMaxLength(100);
                e.Property(x => x.Description).HasMaxLength(500);

                
                e.HasOne(x => x.User)
                    .WithMany(u => u.Categories)
                    .HasForeignKey(x => x.UserId)
                    .OnDelete(DeleteBehavior.Restrict); 

                e.HasIndex(x => new { x.UserId, x.Name }).IsUnique();
            });
        }


        public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            UpdateTimestamps();
            return base.SaveChangesAsync(cancellationToken);
        }

        private void UpdateTimestamps()
        {
            var entries = ChangeTracker.Entries()
                .Where(e => e.Entity is BaseEntity &&
                            (e.State == EntityState.Added || e.State == EntityState.Modified));

            foreach (var entry in entries)
            {
                var entity = (BaseEntity)entry.Entity;
                var now = DateTime.UtcNow;
                
                if (entry.State == EntityState.Added)
                {
                    entity.CreatedAt = now;
                }
                
                entity.UpdatedAt = now;
            }
        }

        private string? GetCurrentUsername()
        {
            try
            {
                return _httpContextAccessor?.HttpContext?.User?.Identity?.Name
                    ?? _httpContextAccessor?.HttpContext?.User?.FindFirst(System.Security.Claims.ClaimTypes.Name)?.Value;
            }
            catch
            {
                return null; 
            }
        }
    }
}
