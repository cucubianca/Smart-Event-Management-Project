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
        public PredictionController(ApplicationDbContext db)
        {
             _db = db;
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

            var results = new List<object>();
            float totalExpected = 0;

            foreach (var reg in registrations)
            {
                var userId = reg.AttendeeId;

                // Build features (same as training)
                int totalRegistered = await _db.EventRegistrations
                    .CountAsync(r => r.AttendeeId == userId);

                int totalAttended = await _db.EventAttendances
                    .CountAsync(a => a.UserId == userId);

                float globalRate = totalRegistered == 0 ? 0 : (float)totalAttended / totalRegistered;

                int orgRegistered = await _db.EventRegistrations
                    .CountAsync(r => r.AttendeeId == userId && r.Event.OrganizerId == organizerId);

                int orgAttended = await _db.EventAttendances
                    .CountAsync(a => a.UserId == userId && a.Event.OrganizerId == organizerId);

                float orgRate = orgRegistered == 0 ? 0 : (float)orgAttended / orgRegistered;

                var input = new AttendancePredictionInput
                {
                    GlobalAttendanceRate = globalRate,
                    OrganizerAttendanceRate = orgRate,
                    PastEventsAttended = totalAttended,
                    PastEventsRegistered = totalRegistered,

                    EventCapacity = ev.Capacity,
                    EventDayOfWeek = (float)ev.StartDate.DayOfWeek,
                    EventHour = ev.StartDate.Hour
                };

                var prediction = predictor.Predict(input);

                totalExpected += prediction.Probability;

                results.Add(new
                {
                    userId,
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