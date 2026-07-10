using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace WebApplication1.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class QAController : ControllerBase
    {
        private readonly ApplicationDbContext _db;
        public QAController(ApplicationDbContext db)
        {
             _db = db;
        }
        [HttpPost("{eventId}/questions")]
        [Authorize] 
        public async Task<IActionResult> AskQuestion(int eventId, [FromBody] AskQuestionDto dto)
        {
            var ev = await _db.Events.FindAsync(eventId);
            if (ev == null) return NotFound("Event not found.");

            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();

            if (string.IsNullOrWhiteSpace(dto.QuestionText))
                return BadRequest("Question cannot be empty.");

            var q = new EventQuestion
            {
                EventId = eventId,
                UserId = userId,
                QuestionText = dto.QuestionText.Trim(),
                CreatedAt = DateTime.UtcNow,
                IsAnonymous = dto.IsAnonymous
            };

            _db.EventQuestions.Add(q);
            await _db.SaveChangesAsync();

            return Ok(new { q.Id });
        }
        
        [HttpGet("{eventId}/questions")]
        [Authorize] 
        public async Task<IActionResult> GetQuestions(int eventId)
        {
            var exists = await _db.Events.AnyAsync(e => e.Id == eventId);
            if (!exists) return NotFound("Event not found.");

            var questions = await _db.EventQuestions
                .Where(q => q.EventId == eventId)
                .Include(q => q.User)
                .OrderByDescending(q => q.CreatedAt)
                .Select(q => new {
                    q.Id,
                    q.QuestionText,
                    q.CreatedAt,
                    IsAnonymous = q.IsAnonymous,
                    UserName = q.IsAnonymous ? "Anonymous attendee" : q.User.FullName,
                    UserEmail = q.IsAnonymous ? null : q.User.Email
                })
                .ToListAsync();

            return Ok(questions);
        }
    }
}