using AutoMapper;
using TaskManagement.API.Models.Auth;
using TaskManagement.API.Models.Tasks;
using TaskManagement.API.Models.ViewModels;
using TaskManagement.Core.Entities;

namespace TaskManagement.API.Mapping
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            ConfigureUserMappings();
            ConfigureTaskMappings();
            ConfigureCategoryMappings();
        }

        private void ConfigureUserMappings()
        {
            CreateMap<User, UserViewModel>();

            CreateMap<RegisterRequest, User>()
                .ForMember(d => d.Id, opt => opt.Ignore())
                .ForMember(d => d.PasswordHash, opt => opt.Ignore())
                .ForMember(d => d.CreatedAt, opt => opt.Ignore())
                .ForMember(d => d.UpdatedAt, opt => opt.Ignore())
                .ForMember(d => d.Tasks, opt => opt.Ignore())
                .ForMember(d => d.Categories, opt => opt.Ignore())
                .ForMember(d => d.Role, opt => opt.MapFrom(s => 
                    string.IsNullOrWhiteSpace(s.Role) ? "User" : s.Role));
        }

        private void ConfigureTaskMappings()
        {
            CreateMap<TaskItem, TaskViewModel>()
                .ForMember(d => d.CategoryName, opt => opt.MapFrom(s => 
                    s.Category != null ? s.Category.Name : null));

            CreateMap<TaskViewModel, TaskItem>()
                .ForMember(d => d.Id, opt => opt.Ignore())
                .ForMember(d => d.UserId, opt => opt.Ignore())
                .ForMember(d => d.User, opt => opt.Ignore())
                .ForMember(d => d.Category, opt => opt.Ignore())
                .ForMember(d => d.CreatedAt, opt => opt.Ignore())
                .ForMember(d => d.UpdatedAt, opt => opt.Ignore())
                .ForMember(d => d.IsDeleted, opt => opt.Ignore())
                .ForMember(d => d.DeletedAt, opt => opt.Ignore());
        }

        private void ConfigureCategoryMappings()
        {
            CreateMap<Category, CategoryViewModel>()
                .ForMember(d => d.TaskCount, opt => opt.MapFrom(s => s.Tasks.Count));

            CreateMap<CategoryViewModel, Category>()
                .ForMember(d => d.Id, opt => opt.Ignore())
                .ForMember(d => d.UserId, opt => opt.Ignore())
                .ForMember(d => d.User, opt => opt.Ignore())
                .ForMember(d => d.Tasks, opt => opt.Ignore())
                .ForMember(d => d.CreatedAt, opt => opt.Ignore())
                .ForMember(d => d.UpdatedAt, opt => opt.Ignore())
                .ForMember(d => d.IsDeleted, opt => opt.Ignore())
                .ForMember(d => d.DeletedAt, opt => opt.Ignore());
        }
    }
}
