namespace TaskManagement.API.Extensions
{
    public static class ServiceCollectionExtensions
    {
        public static IServiceCollection AddWebServices(this IServiceCollection services)
        {
            
            services.AddAutoMapper(typeof(TaskManagement.API.Mapping.MappingProfile));

            
            services.AddControllersWithViews();
            
            
            services.AddControllers()
                .AddJsonOptions(options =>
                {
                    options.JsonSerializerOptions.Converters.Add(
                        new System.Text.Json.Serialization.JsonStringEnumConverter());
                });

            return services;
        }
    }
}
