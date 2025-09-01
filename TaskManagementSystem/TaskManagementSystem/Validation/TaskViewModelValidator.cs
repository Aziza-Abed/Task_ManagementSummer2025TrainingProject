using FluentValidation;
using TaskManagement.API.Models.ViewModels;

namespace TaskManagement.API.Validation
{
    public class TaskViewModelValidator : AbstractValidator<TaskViewModel>
    {
        public TaskViewModelValidator()
        {
            RuleFor(x => x.Title)
                .NotEmpty()
                .WithMessage(BaseValidation.TaskTitleRequiredMessage)
                .Length(BaseValidation.MinTaskTitleLength, BaseValidation.MaxTaskTitleLength)
                .WithMessage(BaseValidation.TaskTitleLengthMessage);

            RuleFor(x => x.Description)
                .MaximumLength(BaseValidation.MaxTaskDescriptionLength)
                .WithMessage(BaseValidation.TaskDescriptionLengthMessage);

            RuleFor(x => x.DueDate)
                .GreaterThan(DateTime.Today.AddDays(-1))
                .WithMessage("Due date cannot be in the past")
                .When(x => x.DueDate.HasValue);

            RuleFor(x => x.Priority)
                .IsInEnum()
                .WithMessage("Invalid priority value");

            RuleFor(x => x.Status)
                .IsInEnum()
                .WithMessage("Invalid status value");

            RuleFor(x => x.CategoryId)
                .GreaterThan(0)
                .WithMessage("Category ID must be greater than 0")
                .When(x => x.CategoryId.HasValue);

            
            RuleFor(x => x)
                .Must(HaveReasonableTitle)
                .WithMessage("Task title contains inappropriate content")
                .Must(NotHaveConflictingDates)
                .WithMessage("Due date cannot be more than 2 years in the future");
        }

        private bool HaveReasonableTitle(TaskViewModel task)
        {
            if (string.IsNullOrWhiteSpace(task.Title)) return false;
            
            var forbidden = new[] { "test", "dummy", "spam", "fake" };
            return !forbidden.Any(word => task.Title.ToLower().Contains(word));
        }

        private bool NotHaveConflictingDates(TaskViewModel task)
        {
            if (!task.DueDate.HasValue) return true;
            
            return task.DueDate.Value <= DateTime.Today.AddYears(2);
        }
    }
}