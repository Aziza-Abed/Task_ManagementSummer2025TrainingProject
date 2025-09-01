using TaskManagement.API.Extensions;
using TaskManagement.API.Middleware;
using Microsoft.EntityFrameworkCore;
using TaskManagement.Infrastructure.Data;

var builder = WebApplication.CreateBuilder(args);


builder.AddLogging();


builder.Services
    .AddDatabaseServices(builder.Configuration)
    .AddRepositories()
    .AddWebServices()
    .AddValidationServices()
    .AddCorsServices(builder.Configuration)
    .AddJwtAuthentication(builder.Configuration)
    .AddSwaggerServices();

var app = builder.Build();



app.UseSwagger();
app.UseSwaggerUI();


app.UseMiddleware<CorrelationIdMiddleware>();
app.UseMiddleware<LoggingMiddleware>();
app.UseMiddleware<ErrorHandlerMiddleware>();


app.UseHttpsRedirection();
app.UseCors("AllowAngular");


app.UseStaticFiles();

app.UseMiddleware<SecurityMiddleware>();

app.UseAuthentication();
app.UseAuthorization();


app.MapControllers();


using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    db.Database.Migrate();
}

app.Run();
