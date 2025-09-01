using System.ComponentModel.DataAnnotations;

namespace TaskManagement.API.Validation
{
    
    
    
    public static class BaseValidation
    {
        
        public const int MaxUsernameLength = 50;
        public const int MaxEmailLength = 100;
        public const int MaxRoleLength = 20;

        
        public const string UserRole = "User";
        public static readonly string[] ValidRoles = { UserRole };

        
        public const int MinPageSize = 1;
        public const int MaxPageSize = 100;
        public const int DefaultPageSize = 10;
        public const int DefaultPage = 1;

        
        public const int MinPasswordLength = 8;
        public const int MaxPasswordLength = 100;

        
        public static readonly string[] CommonPasswords = {
            "password", "123456", "123456789", "12345678", "12345", "1234567",
            "password123", "admin", "qwerty", "abc123", "letmein", "welcome",
            "monkey", "dragon", "master", "sunshine", "shadow", "login"
        };

        public static readonly string[] RequiredSpecialCharacters = {
            "!", "@", "#", "$", "%", "^", "&", "*", "(", ")", "-", "_", "=", "+",
            "[", "]", "{", "}", "\\", "|", ";", ":", "'", "\"", ",", ".", "<", ">", "?", "/"
        };

        // Task String Length Limits
        public const int MaxTaskTitleLength = 200;
        public const int MaxTaskDescriptionLength = 2000;
        public const int MinTaskTitleLength = 3;

        // Common Validation Messages
        public const string RequiredFieldMessage = "{PropertyName} is required.";
        public const string MaxLengthMessage = "{PropertyName} must not exceed {MaxLength} characters.";
        public const string MinLengthMessage = "{PropertyName} must be at least {MinLength} characters.";
        public const string EmailFormatMessage = "{PropertyName} must be a valid email address.";
        public const string TaskTitleRequiredMessage = "Task title is required.";
        public const string TaskTitleLengthMessage = "Task title must be between {MinLength} and {MaxLength} characters.";
        public const string TaskDescriptionLengthMessage = "Task description cannot exceed {MaxLength} characters.";
        public const string FutureDateMessage = "{PropertyName} cannot be in the past.";
    }

    /// <summary>
    /// Custom validation attribute for dates that cannot be in the past
    /// </summary>
    public class FutureDateAttribute : ValidationAttribute
    {
        public bool AllowToday { get; set; } = true;

        public FutureDateAttribute()
        {
            ErrorMessage = BaseValidation.FutureDateMessage;
        }

        public override bool IsValid(object? value)
        {
            if (value == null)
                return true; // Let [Required] handle null validation

            if (value is DateTime dateTime)
            {
                var today = DateTime.Today;
                return AllowToday ? dateTime.Date >= today : dateTime.Date > today;
            }

            return false;
        }

        public override string FormatErrorMessage(string name)
        {
            return AllowToday 
                ? $"{name} cannot be before today" 
                : $"{name} must be after today";
        }
    }
}