using FluentValidation;
using TaskManagement.API.Models.Auth;

namespace TaskManagement.API.Validation
{
    public class LoginRequestValidator : AbstractValidator<LoginRequest>
    {
        public LoginRequestValidator()
        {
            RuleFor(x => x.Email)
                .NotEmpty()
                .WithMessage(BaseValidation.RequiredFieldMessage)
                .EmailAddress()
                .WithMessage(BaseValidation.EmailFormatMessage);

            RuleFor(x => x.Password)
                .NotEmpty()
                .WithMessage(BaseValidation.RequiredFieldMessage);
        }
    }
}
