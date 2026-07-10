using System.Security.Claims;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WebApplication1.Models.DTOs.FeedbackForm;

namespace WebApplication1.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class FeedbackController : ControllerBase
    {
        private readonly ApplicationDbContext _db;
        private readonly SentimentAnalyzer _sentiment;

        public FeedbackController(ApplicationDbContext db, SentimentAnalyzer sentiment)
        {
            _db = db;
            _sentiment = sentiment;
        }

        [HttpDelete("{eventId}/feedback")]
        [Authorize(Roles = "EventOrganizer")]
        public async Task<IActionResult> DeleteFeedbackForm(int eventId)
        {
            var organizerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var ev = await _db.Events.FirstOrDefaultAsync(e => e.Id == eventId && e.OrganizerId == organizerId);
            if (ev == null)
                return Unauthorized("You can only delete feedback for your own events.");

            var form = await _db.FeedbackForms
                .Include(f => f.Questions)
                .FirstOrDefaultAsync(f => f.EventId == eventId);

            if (form == null)
                return NotFound("No feedback form exists for this event.");

            var answers = await _db.FeedbackAnswers
                .Where(a => a.EventId == eventId)
                .ToListAsync();
            _db.FeedbackAnswers.RemoveRange(answers);

            _db.FeedbackQuestions.RemoveRange(form.Questions);

            _db.FeedbackForms.Remove(form);

            await _db.SaveChangesAsync();

            return Ok("Feedback form deleted.");
        }

        [HttpPost("{eventId}/feedback/create")]
        [Authorize(Roles = "EventOrganizer")]
        public async Task<IActionResult> CreateFeedbackForm(int eventId, [FromBody] CreateFeedbackFormDto dto)
        {
            var ev = await _db.Events.FindAsync(eventId);
            if (ev == null) return NotFound("Event not found");

            if (ev.StartDate > DateTime.UtcNow)
                return BadRequest("Feedback can only be created after the event.");

            var existingForm = await _db.FeedbackForms
                .Include(f => f.Questions)
                .FirstOrDefaultAsync(f => f.EventId == eventId);

            if (existingForm != null)
            {
                _db.FeedbackQuestions.RemoveRange(existingForm.Questions);
                _db.FeedbackForms.Remove(existingForm);
            }

            var form = new FeedbackForm
            {
                EventId = eventId,
                Questions = dto.Questions.Select(q => new FeedbackQuestion
                {
                    Text = q.Text ?? "",
                    Type = q.Type ?? "text",
                    OptionsJson = (q.Options != null && q.Options.Any())
                        ? JsonSerializer.Serialize(q.Options)
                        : null
                }).ToList()
            };

            _db.FeedbackForms.Add(form);
            await _db.SaveChangesAsync();

            return Ok(new { formId = form.Id });
        }

        [HttpGet("{eventId}/feedback")]
        [Authorize] 
        public async Task<IActionResult> GetFeedbackForm(int eventId)
        {
            var form = await _db.FeedbackForms
                .Include(f => f.Questions)
                .FirstOrDefaultAsync(f => f.EventId == eventId);

            if (form == null) return NotFound("No feedback form for this event.");

            var dto = new FeedbackFormViewDto
            {
                FormId = form.Id,
                Questions = form.Questions.Select(q => new FeedbackQuestionViewDto
                {
                    Id = q.Id,
                    Text = q.Text,
                    Type = q.Type,
                    Options = string.IsNullOrEmpty(q.OptionsJson)
                        ? null
                        : System.Text.Json.JsonSerializer.Deserialize<List<string>>(q.OptionsJson)
                }).ToList()
            };

            return Ok(dto);
        }

        [HttpPost("{eventId}/feedback/submit")]
        [Authorize] 
        public async Task<IActionResult> SubmitFeedback(int eventId, [FromBody] SubmitFeedbackDto dto)
        {
        var userId =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value ??
            User.FindFirst("sub")?.Value ??
            User.FindFirst("id")?.Value ??
            User.FindFirst("nameid")?.Value ??
            User.FindFirst("unique_name")?.Value;

        bool alreadySubmitted = await _db.FeedbackAnswers
            .AnyAsync(a => a.EventId == eventId && a.UserId == userId);

        if (alreadySubmitted)
        {
            return BadRequest("You already submitted feedback for this event.");
        }

            if (userId == null) return Unauthorized();

            var form = await _db.FeedbackForms
                .Include(f => f.Questions)
                .FirstOrDefaultAsync(f => f.EventId == eventId);

            if (form == null) return NotFound("No feedback form for this event.");
            
            // prevent multiple submissions per user
            var existing = await _db.FeedbackAnswers
                .Include(a => a.Question)
                .Where(a => a.Question.FormId == form.Id && a.UserId == userId)
                .AnyAsync();

            if (existing)
                return BadRequest("You have already submitted feedback for this event.");

            var questionIds = form.Questions.Select(q => q.Id).ToHashSet();

            var answers = dto.Answers
                .Where(a => questionIds.Contains(a.QuestionId))
                .Select(a => new FeedbackAnswer
                {
                    QuestionId = a.QuestionId,
                    UserId = userId,
                    Answer = a.Answer,
                    EventId = eventId 
                }).ToList();

            _db.FeedbackAnswers.AddRange(answers);
            await _db.SaveChangesAsync();

            return Ok();
        }
        [HttpGet("{eventId}/feedback/results")]
        [Authorize(Roles = "EventOrganizer")]
        public async Task<IActionResult> GetFeedbackResults(int eventId)
        {
            var ev = await _db.Events.FindAsync(eventId);
            if (ev == null)
                return NotFound("Event not found.");

            if (ev.StartDate > DateTime.UtcNow)
                return BadRequest("Feedback is not available because the event has not happened yet.");

            // check if a feedback form exists
            var form = await _db.FeedbackForms
                .FirstOrDefaultAsync(f => f.EventId == eventId);

            if (form == null)
                return BadRequest("No feedback form was created for this event.");

            var questions = await _db.FeedbackQuestions
                .Where(q => q.FormId == form.Id)
                .ToListAsync();

            if (questions.Count == 0)
                return BadRequest("The feedback form has no questions.");

            var answers = await _db.FeedbackAnswers
                .Include(a => a.Question)
                .Where(a => a.Question.FormId == form.Id)
                .ToListAsync();

            if (answers.Count == 0)
            { 
                    return BadRequest("No attendees have submitted feedback yet.");
            }

            var result = new FeedbackResultsDto
            {
                Questions = questions.Select(q =>
                {
                    var qAnswers = answers.Where(a => a.QuestionId == q.Id).ToList();

                    var questionResult = new FeedbackQuestionResultDto
                    {
                        QuestionId = q.Id,
                        Text = q.Text,
                        Type = q.Type
                    };

                    if (q.Type == "text")
                    {
                        questionResult.TextAnswers = qAnswers.Select(a => a.Answer).ToList();
                    }
                    else if (q.Type == "multiple")
                    {
                        questionResult.OptionCounts = qAnswers
                            .GroupBy(a => a.Answer)
                            .ToDictionary(g => g.Key, g => g.Count());
                    }
                    else if (q.Type == "rating")
                    {
                        var ratings = qAnswers
                            .Select(a => int.TryParse(a.Answer, out var r) ? r : (int?)null)
                            .Where(r => r.HasValue)
                            .Select(r => r!.Value)
                            .ToList();

                        var ratingCounts = new Dictionary<string, int>
                        {
                            { "1", 0 },
                            { "2", 0 },
                            { "3", 0 },
                            { "4", 0 },
                            { "5", 0 }
                        };

                        foreach (var r in ratings)
                        {
                            var key = r.ToString();
                            if (ratingCounts.ContainsKey(key))
                                ratingCounts[key]++;
                        }

                        questionResult.AverageRating = ratings.Count > 0
                            ? ratings.Average()
                            : 0;

                        questionResult.RatingCounts = ratingCounts;
                    }
                    else if (q.Type == "sentiment")
                    {
                        var rawAnswers = qAnswers.Select(a => a.Answer).Where(a => !string.IsNullOrWhiteSpace(a)).ToList();

                        int positiveCount = 0;
                        int negativeCount = 0;
                        var analyzed = new List<object>();

                        foreach (var answer in rawAnswers)
                        {
                            var sentimentResult = _sentiment.Analyze(answer);
                            if (sentimentResult.IsPositive) positiveCount++;
                            else negativeCount++;

                            analyzed.Add(new
                            {
                                text = answer,
                                isPositive = sentimentResult.IsPositive,
                                confidence = Math.Round(sentimentResult.Probability * 100, 1)
                            });
                        }

                        int total = rawAnswers.Count;
                        questionResult.SentimentAnswers  = analyzed;
                        questionResult.PositiveCount     = positiveCount;
                        questionResult.NegativeCount     = negativeCount;
                        questionResult.PositivePercent   = total > 0 ? Math.Round((double)positiveCount / total * 100, 1) : 0;
                        questionResult.NegativePercent   = total > 0 ? Math.Round((double)negativeCount / total * 100, 1) : 0;
                    }
                    return questionResult;
                }).ToList()
            };
            return Ok(result);
        }
    }
}