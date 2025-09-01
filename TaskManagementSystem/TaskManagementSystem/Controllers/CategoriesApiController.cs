using AutoMapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskManagement.API.Models.ViewModels;
using TaskManagement.API.Services;
using TaskManagement.Core.Entities;
using TaskManagement.Infrastructure.Data;
using TaskManagementCore.Interfaces;
using TaskManagement.API.Services;

namespace TaskManagement.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/v1/[controller]")]
    public class CategoriesApiController : BaseController
    {
        private readonly ICategoryService _categoryService;

        public CategoriesApiController(
            ICategoryService categoryService,
            ICurrentUserService currentUser,
            IMapper mapper,
            ApplicationDbContext context,
            ILogger<CategoriesApiController> logger)
            : base(mapper, currentUser, context, logger)
        {
            _categoryService = categoryService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<CategoryViewModel>>> List()
        {
            var categories = await _categoryService.GetUserCategoriesAsync();
            return Ok(categories);
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<CategoryViewModel>> Get(int id)
        {
            var category = await _categoryService.GetCategoryByIdAsync(id);
            if (category == null)
                return NotFound();
            return Ok(category);
        }

        [HttpPost]
        public async Task<IActionResult> Create(CategoryViewModel req)
        {
            try
            {
                var category = await _categoryService.CreateCategoryAsync(req);
                Logger.LogInformation("User {UserId} created category {CategoryId}", CurrentUser.UserId, category.Id);
                return CreatedAtAction(nameof(Get), new { id = category.Id }, category);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequestWithMessage(ex.Message);
            }
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, CategoryViewModel req)
        {
            try
            {
                var category = await _categoryService.UpdateCategoryAsync(id, req);
                if (category == null)
                    return NotFoundWithMessage();

                Logger.LogInformation("User {UserId} updated category {CategoryId}", CurrentUser.UserId, id);
                return Ok(category);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequestWithMessage(ex.Message);
            }
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var success = await _categoryService.DeleteCategoryAsync(id);
            if (!success)
                return NotFoundWithMessage();

            Logger.LogInformation("User {UserId} deleted category {CategoryId}", CurrentUser.UserId, id);
            return NoContent();
        }
    }
}
