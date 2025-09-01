using FluentValidation;
using TaskManagement.API.Models.Auth;

namespace TaskManagement.API.Validation
{
    public class RegisterRequestValidator : AbstractValidator<RegisterRequest>
    {
        public RegisterRequestValidator()
        {
            RuleFor(x => x.Username)
                .NotEmpty()
                .WithMessage(BaseValidation.RequiredFieldMessage)
                .MaximumLength(BaseValidation.MaxUsernameLength)
                .WithMessage(BaseValidation.MaxLengthMessage);

            RuleFor(x => x.Email)
                .NotEmpty()
                .WithMessage(BaseValidation.RequiredFieldMessage)
                .EmailAddress()
                .WithMessage(BaseValidation.EmailFormatMessage)
                .MaximumLength(BaseValidation.MaxEmailLength)
                .WithMessage(BaseValidation.MaxLengthMessage);

            RuleFor(x => x.Password)
                .NotEmpty()
                .WithMessage(BaseValidation.RequiredFieldMessage)
                .MinimumLength(BaseValidation.MinPasswordLength)
                .WithMessage(BaseValidation.MinLengthMessage)
                .MaximumLength(BaseValidation.MaxPasswordLength)
                .WithMessage(BaseValidation.MaxLengthMessage)
                .Must(HasUppercase)
                .WithMessage("Password must contain at least one uppercase letter (A-Z)")
                .Must(HasLowercase)
                .WithMessage("Password must contain at least one lowercase letter (a-z)")
                .Must(HasDigit)
                .WithMessage("Password must contain at least one digit (0-9)")
                .Must(HasSpecialCharacter)
                .WithMessage("Password must contain at least one special character (!@#$%^&*()_+-=[]{}|;:,.<>?)")
                .Must(NotCommonPassword)
                .WithMessage("Password is too common. Please choose a more secure password.")
                .Must((request, password) => NotContainPersonalInfo(request, password))
                .WithMessage("Password cannot contain username or email information");

            RuleFor(x => x.Role)
                .MaximumLength(BaseValidation.MaxRoleLength)
                .WithMessage(BaseValidation.MaxLengthMessage)
                .Must(r => string.IsNullOrWhiteSpace(r) || BaseValidation.ValidRoles.Contains(r!))
                .WithMessage($"Role must be one of: {string.Join(", ", BaseValidation.ValidRoles)}");
        }

        private bool HasUppercase(string pwd)
        {
            if (string.IsNullOrEmpty(pwd)) return false;
            return pwd.Any(char.IsUpper);
        }

        private bool HasLowercase(string pwd)
        {
            if (string.IsNullOrEmpty(pwd)) return false;
            return pwd.Any(char.IsLower);
        }

        private bool HasDigit(string pwd)
        {
            if (string.IsNullOrEmpty(pwd)) return false;
            return pwd.Any(char.IsDigit);
        }

        private bool HasSpecialCharacter(string pwd)
        {
            if (string.IsNullOrEmpty(pwd)) return false;
            return BaseValidation.RequiredSpecialCharacters.Any(special => pwd.Contains(special));
        }

        private bool NotCommonPassword(string pwd)
        {
            if (string.IsNullOrEmpty(pwd)) return false;
            return !BaseValidation.CommonPasswords.Any(common => 
                string.Equals(pwd, common, StringComparison.OrdinalIgnoreCase));
        }

        private bool NotContainPersonalInfo(RegisterRequest request, string pwd)
        {
            if (string.IsNullOrEmpty(pwd) || request == null) return false;
            
            var pwdLower = pwd.ToLower();
            
            
            if (!string.IsNullOrEmpty(request.Username) && 
                pwdLower.Contains(request.Username.ToLower()))
                return false;
                
            
            if (!string.IsNullOrEmpty(request.Email))
            {
                var emailLocalPart = request.Email.Split('@')[0].ToLower();
                if (pwdLower.Contains(emailLocalPart))
                    return false;
            }
            
            return true;
        }
    }
}
