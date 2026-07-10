using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace WebApplication1.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PredictionController : ControllerBase
    {
        private readonly ApplicationDbContext _db;
        private readonly AttendanceFeatureBuilder _features;
        public PredictionController(ApplicationDbContext db, AttendanceFeatureBuilder features)
        {
            _db      = db;
            _features = features;
        }

        [HttpPost("train-attendance-model")]
        [Authorize(Roles = "EventOrganizer")]
        public async Task<IActionResult> TrainModel(
            [FromServices] AttendanceModelTrainer trainer)
        {
            await trainer.TrainAndSaveAsync();
            return Ok("Model trained and saved.");
        }
        
        [HttpGet("{eventId}/predicted-attendance")]
        [Authorize(Roles = "EventOrganizer")]
        public async Task<IActionResult> GetPredictedAttendance(
            int eventId,
            [FromServices] AttendancePredictor predictor)
        {
            var organizerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var ev = await _db.Events
                .FirstOrDefaultAsync(e => e.Id == eventId && e.OrganizerId == organizerId);

            if (ev == null)
                return Unauthorized("You can only view predictions for your own events.");

            var registrations = await _db.EventRegistrations
                .Where(r => r.EventId == eventId)
                .Include(r => r.Attendee)
                .ToListAsync();

            var attendeeIds = registrations.Select(r => r.AttendeeId).ToList();

            var statsByUser = await _features.BuildStatsForUsersAsync(attendeeIds, organizerId,eventId);

            var results = new List<object>();
            float totalExpected = 0;

            foreach (var reg in registrations)
            {
                var stats = statsByUser[reg.AttendeeId];          
                var input = _features.BuildFeatures(stats, ev);   
                var prediction = predictor.Predict(input);

                totalExpected += prediction.Probability;

                results.Add(new
                {
                    userId = reg.AttendeeId,
                    reg.Attendee.FullName,
                    reg.Attendee.Email,
                    probability = Math.Round(prediction.Probability * 100, 1)
                });
            }

            return Ok(new
            {
                eventId,
                expectedAttendance = Math.Round(totalExpected, 1),
                capacity = ev.Capacity,
                users = results
            });
        }
    }
}