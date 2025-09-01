using AutoMapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskManagement.API.Services;
using TaskManagement.Infrastructure.Data;

namespace TaskManagement.API.Controllers
{
    
    
    
    [Authorize]
    [ApiController]
    [Route("api/v1/[controller]")]
    public abstract class BaseController : ControllerBase
    {
        protected readonly IMapper Mapper;
        protected readonly ICurrentUserService CurrentUser;
        protected readonly ApplicationDbContext Context;
        protected readonly ILogger Logger;

        protected BaseController(
            IMapper mapper,
            ICurrentUserService currentUser,
            ApplicationDbContext context,
            ILogger logger)
        {
            Mapper = mapper;
            CurrentUser = currentUser;
            Context = context;
            Logger = logger;
        }

        
        
        
        protected async Task SaveChangesAsync()
        {
            await Context.SaveChangesAsync();
        }

        
        
        
        protected IActionResult NotFoundWithMessage(string message = "Resource not found")
        {
            return NotFound(new { message });
        }

        
        
        
        protected IActionResult BadRequestWithMessage(string message)
        {
            return BadRequest(new { message });
        }

        
        
        
        protected IActionResult OkWithData<T>(T data, string? message = null)
        {
            if (message != null)
                return Ok(new { data, message });
            return Ok(data);
        }
    }
}