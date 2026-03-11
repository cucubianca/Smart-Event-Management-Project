using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using WebApplication1.Models;
using WebApplication1.Models.DTOs.Events;

namespace WebApplication1.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EventController : ControllerBase
    {
        private readonly ApplicationDbContext _db;

        public EventController(ApplicationDbContext db)
        {
            _db = db;
        }

        // Create Event (Organizer only)
        [HttpPost]
        [Authorize(Roles = "EventOrganizer")]
        public async Task<IActionResult> CreateEvent([FromBody] CreateEventDto dto)
        {
            var organizerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var ev = new Event
            {
                Title = dto.Title,
                Description = dto.Description,
                StartDate = dto.StartDate,
                Location = dto.Location,
                Capacity = dto.Capacity,
                OrganizerId = organizerId
            };

            _db.Events.Add(ev);
            await _db.SaveChangesAsync();

            return Ok(ev);
        }

        [HttpGet("my-events")]
        [Authorize(Roles = "EventOrganizer")]
        public async Task<IActionResult> GetMyEvents()
        {
            var organizerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var events = await _db.Events
                .Where(e => e.OrganizerId == organizerId) // get events created only by this organizer
                .ToListAsync();

            return Ok(events);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "EventOrganizer")]
        public async Task<IActionResult> UpdateEvent(int id, [FromBody] UpdateEventDto dto)
        {
            var organizerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var ev = await _db.Events.FirstOrDefaultAsync(e => e.Id == id && e.OrganizerId == organizerId);
            if (ev == null)
                return NotFound("Event not found or not yours.");

            ev.Title = dto.Title;
            ev.Description = dto.Description;
            ev.StartDate = dto.StartDate;
            ev.Location = dto.Location;
            ev.Capacity = dto.Capacity;

            await _db.SaveChangesAsync();
            return Ok(ev);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "EventOrganizer")]
        public async Task<IActionResult> DeleteEvent(int id)
        {
            var organizerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var ev = await _db.Events.FirstOrDefaultAsync(e => e.Id == id && e.OrganizerId == organizerId);
            if (ev == null)
                return NotFound("Event not found or not yours.");

            _db.Events.Remove(ev);
            await _db.SaveChangesAsync();

            return Ok("Event deleted.");
        }

        [HttpGet("all")]
        [Authorize(Roles = "Administrator")]
        public async Task<IActionResult> GetAllEvents()
        {
            var events = await _db.Events
                .Include(e => e.Organizer)
                .Select(e => new {
                    e.Id,
                    e.Title,
                    e.Description,
                    e.StartDate,
                    e.Location,
                    e.Capacity,
                    OrganizerName = e.Organizer.FullName
                })
                .ToListAsync();

            return Ok(events);
        }

        [HttpPut("admin-edit/{id}")]
        [Authorize(Roles = "Administrator")]
        public async Task<IActionResult> AdminEditEvent(int id, [FromBody] UpdateEventDto dto)
        {
            var ev = await _db.Events.FindAsync(id);
            if (ev == null) return NotFound();

            ev.Title = dto.Title;
            ev.Description = dto.Description;
            ev.StartDate = dto.StartDate;
            ev.Location = dto.Location;
            ev.Capacity = dto.Capacity;

            await _db.SaveChangesAsync();
            return Ok(ev);
        }

        [HttpDelete("admin-delete/{id}")]
        [Authorize(Roles = "Administrator")]
        public async Task<IActionResult> AdminDeleteEvent(int id)
        {
            var ev = await _db.Events.FindAsync(id);
            if (ev == null) return NotFound();

            _db.Events.Remove(ev);
            await _db.SaveChangesAsync();

            return Ok("Event deleted.");
        }

        [HttpGet("public")]
        [AllowAnonymous]
        public async Task<IActionResult> GetPublicEvents()
        {
            var events = await _db.Events
                .Include(e => e.Organizer)
                .Select(e => new {
                    e.Id,
                    e.Title,
                    e.Description,
                    e.StartDate,
                    e.Location,
                    e.Capacity,
                    OrganizerName = e.Organizer.FullName
                })
                .ToListAsync();

            return Ok(events);
        }

        [HttpPost("register/{eventId}")]
        [Authorize(Roles = "Attendee")]
        public async Task<IActionResult> RegisterForEvent(int eventId)
        {
            var attendeeId = User.FindFirstValue(ClaimTypes.NameIdentifier);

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
                    r.Event.Capacity
                })
                .ToListAsync();

            return Ok(events);
        }

    }
}
