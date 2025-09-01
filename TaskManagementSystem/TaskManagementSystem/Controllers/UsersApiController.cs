using AutoMapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskManagement.API.Models.ViewModels;
using TaskManagement.API.Services;
using TaskManagement.Infrastructure.Data;
using TaskManagementCore.Interfaces;

namespace TaskManagement.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/v1/[controller]")]
    public class UsersApiController : BaseController
    {
        private readonly IUserRepository _users;

        public UsersApiController(
            IUserRepository users,
            ICurrentUserService currentUser,
            IMapper mapper,
            ApplicationDbContext context,
            ILogger<UsersApiController> logger)
            : base(mapper, currentUser, context, logger)
        {
            _users = users;
        }

        
        
        
        [HttpGet("me")]
        public async Task<ActionResult<UserViewModel>> GetProfile()
        {
            var user = await _users.GetByIdAsync(CurrentUser.UserId);
            if (user == null) 
                return NotFound();
            
            var dto = Mapper.Map<UserViewModel>(user);
            if (!string.IsNullOrEmpty(user.ImageUrl))
            {
                var baseUrl = $"{Request.Scheme}://{Request.Host}";
                dto.ImageUrl = $"{baseUrl}{user.ImageUrl}";
            }
            return Ok(dto);
        }

        
        
        
        [HttpPut("me")]
        public async Task<IActionResult> UpdateProfile(UserViewModel request)
        {
            var user = await _users.GetByIdAsync(CurrentUser.UserId);
            if (user == null)
                return NotFound();

            
            user.Username = request.Username;
            user.Email = request.Email;
            user.ImageUrl = request.ImageUrl;

            await Context.SaveChangesAsync();
            
            Logger.LogInformation("User profile updated - UserId: {UserId}", CurrentUser.UserId);
            
            var dto = Mapper.Map<UserViewModel>(user);
            if (!string.IsNullOrEmpty(user.ImageUrl))
            {
                var baseUrl = $"{Request.Scheme}://{Request.Host}";
                dto.ImageUrl = $"{baseUrl}{user.ImageUrl}";
            }
            return Ok(dto);
        }

        
        
        
        [HttpPost("me/profile-picture")]
        [Consumes("multipart/form-data")]
        public async Task<ActionResult<UserViewModel>> UploadProfilePicture(IFormFile profilePicture)
        {
            if (profilePicture == null || profilePicture.Length == 0)
                return BadRequest("No file uploaded");

            
            var allowedTypes = new[] { "image/jpeg", "image/png", "image/gif", "image/webp" };
            if (!allowedTypes.Contains(profilePicture.ContentType.ToLower()))
                return BadRequest("Only JPEG, PNG, GIF, and WebP images are allowed");

            
            const int maxFileSize = 5 * 1024 * 1024;
            if (profilePicture.Length > maxFileSize)
                return BadRequest("File size must be less than 5MB");

            var user = await _users.GetByIdAsync(CurrentUser.UserId);
            if (user == null)
                return NotFound();

            try
            {
                
                var uploadsPath = Path.Combine("wwwroot", "uploads", "profiles");
                Directory.CreateDirectory(uploadsPath);

                
                var fileName = $"{CurrentUser.UserId}_{Guid.NewGuid()}{Path.GetExtension(profilePicture.FileName)}";
                var filePath = Path.Combine(uploadsPath, fileName);

                
                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await profilePicture.CopyToAsync(stream);
                }

                
                var imageUrl = $"/uploads/profiles/{fileName}";
                user.ImageUrl = imageUrl;
                await Context.SaveChangesAsync();

                Logger.LogInformation("Profile picture uploaded - UserId: {UserId}, ImageUrl: {ImageUrl}", 
                    CurrentUser.UserId, imageUrl);

                var dto = Mapper.Map<UserViewModel>(user);
                if (!string.IsNullOrEmpty(user.ImageUrl))
                {
                    var baseUrl = $"{Request.Scheme}://{Request.Host}";
                    dto.ImageUrl = $"{baseUrl}{user.ImageUrl}";
                }
                return Ok(dto);
            }
            catch (Exception ex)
            {
                Logger.LogError(ex, "Failed to upload profile picture - UserId: {UserId}", CurrentUser.UserId);
                return StatusCode(500, "Failed to upload profile picture");
            }
        }

        
        
        
        [HttpDelete("me/profile-picture")]
        public async Task<ActionResult<UserViewModel>> RemoveProfilePicture()
        {
            var user = await _users.GetByIdAsync(CurrentUser.UserId);
            if (user == null)
                return NotFound();

            try
            {
                
                if (!string.IsNullOrEmpty(user.ImageUrl) && user.ImageUrl.StartsWith("/uploads/profiles/"))
                {
                    var fileName = Path.GetFileName(user.ImageUrl);
                    var filePath = Path.Combine("wwwroot", "uploads", "profiles", fileName);
                    if (System.IO.File.Exists(filePath))
                    {
                        System.IO.File.Delete(filePath);
                    }
                }

                
                user.ImageUrl = null;
                await Context.SaveChangesAsync();

                Logger.LogInformation("Profile picture removed - UserId: {UserId}", CurrentUser.UserId);

                var dto = Mapper.Map<UserViewModel>(user);
                if (!string.IsNullOrEmpty(user.ImageUrl))
                {
                    var baseUrl = $"{Request.Scheme}://{Request.Host}";
                    dto.ImageUrl = $"{baseUrl}{user.ImageUrl}";
                }
                return Ok(dto);
            }
            catch (Exception ex)
            {
                Logger.LogError(ex, "Failed to remove profile picture - UserId: {UserId}", CurrentUser.UserId);
                return StatusCode(500, "Failed to remove profile picture");
            }
        }
    }
}
