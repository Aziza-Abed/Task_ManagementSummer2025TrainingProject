namespace TaskManagement.API.Middleware
{
    
    
    
    public class CorrelationIdMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<CorrelationIdMiddleware> _logger;
        private const string CorrelationIdHeaderName = "X-Correlation-ID";

        public CorrelationIdMiddleware(RequestDelegate next, ILogger<CorrelationIdMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            
            var correlationId = GetOrCreateCorrelationId(context);
            
            
            context.Response.Headers[CorrelationIdHeaderName] = correlationId;
            
            
            using (_logger.BeginScope(new Dictionary<string, object>
            {
                ["CorrelationId"] = correlationId,
                ["RequestPath"] = context.Request.Path,
                ["RequestMethod"] = context.Request.Method,
                ["UserId"] = context.User?.Identity?.Name ?? "Anonymous"
            }))
            {
                _logger.LogInformation("Request started: {Method} {Path}", 
                    context.Request.Method, context.Request.Path);

                var stopwatch = System.Diagnostics.Stopwatch.StartNew();
                
                await _next(context);
                
                stopwatch.Stop();
                
                _logger.LogInformation("Request completed: {Method} {Path} - {StatusCode} in {ElapsedMs}ms",
                    context.Request.Method, context.Request.Path, context.Response.StatusCode, stopwatch.ElapsedMilliseconds);
            }
        }

        private string GetOrCreateCorrelationId(HttpContext context)
        {
            
            if (context.Request.Headers.TryGetValue(CorrelationIdHeaderName, out var correlationId) &&
                !string.IsNullOrWhiteSpace(correlationId))
            {
                return correlationId!;
            }

            
            return Guid.NewGuid().ToString();
        }
    }
}