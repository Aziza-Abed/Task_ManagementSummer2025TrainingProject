using FluentValidation;
using TaskManagement.API.Models.ViewModels;

namespace TaskManagement.API.Validation
{
    public class CategoryViewModelValidator : AbstractValidator<CategoryViewModel>
    {
        public CategoryViewModelValidator()
        {
            RuleFor(x => x.Name)
                .NotEmpty()
                .WithMessage("Category name is required")
                .MaximumLength(100)
                .WithMessage("Category name cannot exceed 100 characters")
                .Matches("^[a-zA-Z0-9 ._-]+$")
                .WithMessage("Category name can only contain letters, numbers, spaces, dots, underscores, and hyphens");

            RuleFor(x => x.Description)
                .MaximumLength(500)
                .WithMessage("Description cannot exceed 500 characters");
        }
    }
}