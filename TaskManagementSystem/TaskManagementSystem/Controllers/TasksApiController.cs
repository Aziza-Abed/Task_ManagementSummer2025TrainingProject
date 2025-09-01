using AutoMapper;
using Microsoft.AspNetCore.Mvc;
using TaskManagement.API.Models.ViewModels;
using TaskManagement.API.Models.Tasks;
using TaskManagement.API.Services;
using TaskManagement.Infrastructure.Data;

namespace TaskManagement.API.Controllers
{
    
    
    
    [Route("api/v1/[controller]")]
    public class TasksApiController : BaseController
    {
        private readonly ITaskService _taskService;

        public TasksApiController(
            ITaskService taskService,
            ICurrentUserService currentUser,
            IMapper mapper,
            ApplicationDbContext context,
            ILogger<TasksApiController> logger)
            : base(mapper, currentUser, context, logger)
        {
            _taskService = taskService;
        }

        
        
        
        
        
        [HttpGet]
        public async Task<ActionResult<IEnumerable<TaskViewModel>>> Get([FromQuery] TaskFilterRequest filters)
        {
            var tasks = await _taskService.GetUserTasksAsync(filters);
            return Ok(tasks);
        }

        
        
        
        
        
        [HttpGet("{id:int}")]
        public async Task<ActionResult<TaskViewModel>> GetById(int id)
        {
            var task = await _taskService.GetTaskByIdAsync(id);
            if (task == null)
                return NotFound();

            return Ok(task);
        }

        
        
        
        
        
        [HttpPost]
        public async Task<IActionResult> Create(TaskViewModel request)
        {
            try
            {
                var task = await _taskService.CreateTaskAsync(request);
                Logger.LogInformation("Task created successfully - TaskId: {TaskId}, UserId: {UserId}, Title: '{Title}', Category: {CategoryId}, Priority: {Priority}",
                    task.Id, CurrentUser.UserId, task.Title, task.CategoryId, task.Priority);
                
                return CreatedAtAction(nameof(GetById), new { id = task.Id }, task);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequestWithMessage(ex.Message);
            }
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, TaskViewModel request)
        {
            try
            {
                var task = await _taskService.UpdateTaskAsync(id, request);
                if (task == null)
                    return NotFoundWithMessage("Task not found");

                Logger.LogInformation("Task updated - TaskId: {TaskId}, UserId: {UserId}",
                    id, CurrentUser.UserId);
                
                return Ok(task);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequestWithMessage(ex.Message);
            }
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var success = await _taskService.DeleteTaskAsync(id);
            if (!success)
                return NotFoundWithMessage("Task not found");

            Logger.LogInformation("Task deleted - TaskId: {TaskId}, UserId: {UserId}",
                id, CurrentUser.UserId);
            
            return NoContent();
        }

        [HttpPatch("{id:int}/status")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] Core.Enums.TaskStatus status)
        {
            var task = await _taskService.UpdateTaskStatusAsync(id, status);
            if (task == null)
                return NotFoundWithMessage("Task not found");

            Logger.LogInformation("Task status updated - TaskId: {TaskId}, Status: {Status}, UserId: {UserId}",
                id, status, CurrentUser.UserId);
            
            return Ok(task);
        }
    }
}