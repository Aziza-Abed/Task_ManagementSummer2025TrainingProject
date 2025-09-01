namespace TaskManagement.API.Middleware
{
    
    
    
    public class SecurityMiddleware
    {
        private readonly RequestDelegate _next;

        public SecurityMiddleware(RequestDelegate next)
        {
            _next = next;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            
            context.Response.Headers["X-Content-Type-Options"] = "nosniff";
            
            
            context.Response.Headers["X-Frame-Options"] = "DENY";
            
            
            context.Response.Headers["Content-Security-Policy"] = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'";
            
            
            context.Response.Headers["Referrer-Policy"] = "no-referrer";
            
            
            context.Response.Headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains";
            
            
            context.Response.Headers["Cache-Control"] = "no-cache, no-store, must-revalidate";
            context.Response.Headers["Pragma"] = "no-cache";
            context.Response.Headers["Expires"] = "0";

            await _next(context);
        }
    }
}