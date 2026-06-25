
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WebApplication1.Models;

namespace WebApplication1.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class RegistrationController : ControllerBase
    {
        private readonly ApplicationDbContext _db;
        public RegistrationController(ApplicationDbContext db)
        {
             _db = db;
        }
        
        [HttpGet("{eventId}/registrations/list")]
        [Authorize(Roles = "EventOrganizer")]
        public async Task<IActionResult> GetEventRegistrations(int eventId)
        {
            var organizerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var ev = await _db.Events
                .FirstOrDefaultAsync(e => e.Id == eventId && e.OrganizerId == organizerId);

            if (ev == null)
                return Unauthorized("You can only view registrations for your own events.");

            var registrations = await _db.EventRegistrations
                .Where(r => r.EventId == eventId)
                .Include(r => r.Attendee)
                .Select(r => new {
                    r.Attendee.Id,
                    r.Attendee.FullName,
                    r.Attendee.Email
                })
                .ToListAsync();

            return Ok(registrations);
        }

        [HttpGet("{eventId}/registrations/stream")]
        [Authorize(Roles = "EventOrganizer")]
        public async Task StreamRegistrations(int eventId)
        {
            var token = HttpContext.Request.Query["access_token"];

            if (!string.IsNullOrEmpty(token))
                HttpContext.Request.Headers["Authorization"] = "Bearer " + token;

            Response.Headers.Add("Content-Type", "text/event-stream");
            Response.Headers.Add("Cache-Control", "no-cache");
            Response.Headers.Add("Connection", "keep-alive");

            var organizerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var ev = await _db.Events
                .FirstOrDefaultAsync(e => e.Id == eventId && e.OrganizerId == organizerId);

            if (ev == null)
            {
                Response.StatusCode = 401;
                await Response.WriteAsync("data: Unauthorized\n\n");
                await Response.Body.FlushAsync();
                return;
            }

            int lastId = await _db.EventRegistrations
                .Where(r => r.EventId == eventId)
                .MaxAsync(r => (int?)r.Id) ?? 0;

            while (!HttpContext.RequestAborted.IsCancellationRequested)
            {
                var newRegs = await _db.EventRegistrations
                    .Where(r => r.EventId == eventId && r.Id > lastId)
                    .Include(r => r.Attendee)
                    .OrderBy(r => r.Id)
                    .ToListAsync();

                if (newRegs.Any())
                {
                    lastId = newRegs.Max(r => r.Id);

                    var payload = newRegs.Select(r => new {
                        Id = r.Id,
                        FullName = r.Attendee.FullName,
                        Email = r.Attendee.Email
                    });

                    string json = System.Text.Json.JsonSerializer.Serialize(payload);

                    await Response.WriteAsync($"data: {json}\n\n");
                    await Response.Body.FlushAsync();
                }

                await Task.Delay(2000);
            }
        }
        [HttpPost("register/{eventId}")]
        [Authorize(Roles = "Attendee")]
        public async Task<IActionResult> RegisterForEvent(int eventId)
        {
            var attendeeId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var ev = await _db.Events.FindAsync(eventId);
            if (ev == null)
                return NotFound("Event not found.");
            if (ev.RegistrationDeadline.HasValue && DateTime.UtcNow > ev.RegistrationDeadline.Value)
                return BadRequest("Registration for this event is closed.");

            bool alreadyRegistered = await _db.EventRegistrations
                .AnyAsync(r => r.EventId == eventId && r.AttendeeId == attendeeId);

            if (alreadyRegistered)
                return BadRequest("You are already registered for this event.");

            var registration = new EventRegistration
            {
                EventId = eventId,
                AttendeeId = attendeeId
            };

            _db.EventRegistrations.Add(registration);
            await _db.SaveChangesAsync();

            return Ok("Registered successfully.");
        }

        [HttpGet("my-registrations")]
        [Authorize(Roles = "Attendee")]
        public async Task<IActionResult> GetMyRegistrations()
        {
            var attendeeId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var events = await _db.EventRegistrations
                .Where(r => r.AttendeeId == attendeeId)
                .Include(r => r.Event)
                .Select(r => new {
                    r.Event.Id,
                    r.Event.Title,
                    r.Event.Description,
                    r.Event.StartDate,
                    r.Event.Location,
                    r.Event.Capacity,
                    r.Event.ItineraryPdfPath,
                    r.Event.RegistrationDeadline,
                    r.CreatedAt

                })
                .ToListAsync();

            return Ok(events);
        }
    }
}