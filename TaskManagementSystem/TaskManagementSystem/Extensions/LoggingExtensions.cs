using Serilog;

namespace TaskManagement.API.Extensions
{
    public static class LoggingExtensions
    {
        public static WebApplicationBuilder AddLogging(this WebApplicationBuilder builder)
        {
            Log.Logger = new LoggerConfiguration()
                .Enrich.FromLogContext()
                .MinimumLevel.Warning()
                .WriteTo.Console()
                .CreateLogger();
            
            builder.Host.UseSerilog();
            
            return builder;
        }
    }
}