using FluentValidation;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;

namespace TaskManagement.API.Middleware
{
    
    public class UnauthorizedException : Exception
    {
        public UnauthorizedException(string message) : base(message) { }
    }

    public class ForbiddenException : Exception
    {
        public ForbiddenException(string message) : base(message) { }
    }

    public class ErrorHandlerMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<ErrorHandlerMiddleware> _logger;

        public ErrorHandlerMiddleware(RequestDelegate next, ILogger<ErrorHandlerMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task Invoke(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (ValidationException ex)
            {
                await HandleValidationException(context, ex);
            }
            catch (UnauthorizedException ex)
            {
                await WriteErrorResponse(context, 401, "Unauthorized", ex.Message);
            }
            catch (ForbiddenException ex)
            {
                await WriteErrorResponse(context, 403, "Forbidden", ex.Message);
            }
            catch (UnauthorizedAccessException ex)
            {
                await WriteErrorResponse(context, 401, "Unauthorized", ex.Message);
            }
            catch (KeyNotFoundException ex)
            {
                _logger.LogWarning(ex, "Resource not found");
                await WriteErrorResponse(context, 404, "Not Found", ex.Message);
            }
            catch (ArgumentException ex)
            {
                _logger.LogWarning(ex, "Invalid argument provided");
                await WriteErrorResponse(context, 400, "Bad Request", ex.Message);
            }
            catch (InvalidOperationException ex)
            {
                _logger.LogWarning(ex, "Invalid operation attempted");
                await WriteErrorResponse(context, 400, "Bad Request", ex.Message);
            }
            catch (DbUpdateException ex)
            {
                _logger.LogError(ex, "Database update failed");
                var message = ex.Message.Contains("duplicate") || ex.Message.Contains("unique")
                    ? "A record with this information already exists."
                    : "A database error occurred.";
                await WriteErrorResponse(context, 400, "Database Error", message);
            }
            catch (TimeoutException ex)
            {
                _logger.LogError(ex, "Operation timed out");
                await WriteErrorResponse(context, 408, "Request Timeout", "The request took too long to complete.");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Unhandled exception occurred");
                await WriteErrorResponse(context, 500, "Server Error", "An unexpected error occurred.");
            }
        }

        private static async Task HandleValidationException(HttpContext context, ValidationException ex)
        {
            var errors = new Dictionary<string, string[]>();
            foreach (var error in ex.Errors)
            {
                if (errors.ContainsKey(error.PropertyName))
                {
                    var existingErrors = errors[error.PropertyName].ToList();
                    existingErrors.Add(error.ErrorMessage);
                    errors[error.PropertyName] = existingErrors.ToArray();
                }
                else
                {
                    errors[error.PropertyName] = new[] { error.ErrorMessage };
                }
            }

            var response = new
            {
                title = "Validation Error",
                status = 400,
                errors = errors
            };

            context.Response.StatusCode = 400;
            context.Response.ContentType = "application/json";
            await context.Response.WriteAsync(JsonSerializer.Serialize(response));
        }

        private static async Task WriteErrorResponse(HttpContext context, int statusCode, string title, string message)
        {
            var response = new
            {
                title = title,
                status = statusCode,
                message = message
            };

            context.Response.StatusCode = statusCode;
            context.Response.ContentType = "application/json";
            await context.Response.WriteAsync(JsonSerializer.Serialize(response));
        }
    }
}
