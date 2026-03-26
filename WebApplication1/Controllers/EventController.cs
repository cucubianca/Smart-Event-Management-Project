using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using WebApplication1.Models;
using WebApplication1.Models.DTOs.Events;
using WebApplication1.Services.Interfaces;
using WebApplication1.Models.DTOs.Attendance;
using System;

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

        [HttpGet("{id}")]
        [Authorize(Roles = "EventOrganizer")]
        public async Task<IActionResult> GetEventById(int id)
        {
            var ev = await _db.Events
                .Include(e => e.Organizer)
                .FirstOrDefaultAsync(e => e.Id == id);

            if (ev == null)
                return NotFound();

            return Ok(new
            {
                ev.Id,
                ev.Title,
                ev.Description,
                ev.StartDate,
                ev.Location,
                ev.Capacity,
                OrganizerName = ev.Organizer.FullName
            });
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

        [HttpPut("edit/{id}")]
        [Authorize(Roles = "EventOrganizer")]
        public async Task<IActionResult> OrganizerEditEvent(int id, [FromBody] UpdateEventDto dto)
        {
            var organizerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var ev = await _db.Events
                .FirstOrDefaultAsync(e => e.Id == id && e.OrganizerId == organizerId);

            if (ev == null)
                return Unauthorized("You can only edit your own events.");

            ev.Title = dto.Title;
            ev.Description = dto.Description;
            ev.StartDate = dto.StartDate;
            ev.Location = dto.Location;
            ev.Capacity = dto.Capacity;

            await _db.SaveChangesAsync();
            return Ok(ev);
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
            try
            {
                // Delete attendance records
                var attendances = _db.EventAttendances.Where(a => a.EventId == id);
                _db.EventAttendances.RemoveRange(attendances);

                // Delete registrations
                var registrations = _db.EventRegistrations.Where(r => r.EventId == id);
                _db.EventRegistrations.RemoveRange(registrations);

                // Delete QR codes
                var qrs = _db.EventQRCodes.Where(q => q.EventId == id);
                _db.EventQRCodes.RemoveRange(qrs);

                // Delete the event
                var ev = await _db.Events.FindAsync(id);
                if (ev == null) return NotFound();

                _db.Events.Remove(ev);

                await _db.SaveChangesAsync();
                return Ok("Event deleted successfully.");
            }
            catch (Exception ex)
            {
                Console.WriteLine("DELETE ERROR: " + ex.Message);
                return StatusCode(500, "Error deleting event: " + ex.Message);
            }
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

        [HttpGet("{eventId}/generate-qr")]
        [Authorize(Roles = "EventOrganizer")]
        public async Task<IActionResult> GenerateQr(int eventId, [FromServices] IQrService qrService)
        {
            string token = Guid.NewGuid().ToString();

            var qr = new EventQRCode
            {
                EventId = eventId,
                Token = token,
                ExpirationTime = DateTime.UtcNow.AddHours(4)
            };

            _db.EventQRCodes.Add(qr);
            await _db.SaveChangesAsync();

            //encode token into qr
            string qrContent = $"event:{eventId};token:{token}";
            string qrBase64 = qrService.GenerateQrBase64(qrContent);

            return Ok(new
            {
                eventId,
                token,
                qrBase64
            });
        }

        [HttpPost("validate-attendance")]
        [Authorize(Roles = "Attendee")]
        public async Task<IActionResult> ValidateAttendance(
            [FromBody] ScanAttendanceDto dto,
            [FromServices] IGeoService geoService)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            // get qr
            var qr = await _db.EventQRCodes
                .Include(q => q.Event)
                .FirstOrDefaultAsync(q => q.Token == dto.Token);

            if (qr == null)
                return BadRequest("Invalid QR token");
            // check qr expiation
            if (qr.ExpirationTime < DateTime.UtcNow)
                return BadRequest("QR code expired");

            // check registration
            bool registered = await _db.EventRegistrations
                .AnyAsync(r => r.EventId == qr.EventId && r.AttendeeId == userId);

            if (!registered)
                return BadRequest("User is not registered for this event");

            // get event location

            var parts = qr.Event.Location.Split(',');

            if (parts.Length != 2 ||
                !double.TryParse(parts[0], System.Globalization.NumberStyles.Any, System.Globalization.CultureInfo.InvariantCulture, out double eventLat) ||
                !double.TryParse(parts[1], System.Globalization.NumberStyles.Any, System.Globalization.CultureInfo.InvariantCulture, out double eventLon))
            {
                return BadRequest($"Invalid event location format: '{qr.Event.Location}'");
            }

            // calculate distance
            double distance = geoService.CalculateDistance(eventLat, eventLon, dto.Latitude, dto.Longitude);

            // TEMPORARY: 500 meters for laptop testing
            bool isValid = distance <= 500;

            if (!isValid)
                return BadRequest($"Too far. Distance = {distance:F2} meters");

            var attendance = new EventAttendance
            {
                EventId = qr.EventId,
                UserId = userId,
                ScanTimestamp = DateTime.UtcNow,
                Latitude = dto.Latitude,
                Longitude = dto.Longitude,
                IsValidLocation = isValid
            };

            _db.EventAttendances.Add(attendance);
            await _db.SaveChangesAsync();

            return Ok($"DEBUG: Attendance validated. Distance = {distance:F2} meters");
        }

        [HttpGet("{eventId}/attendance")]
        [Authorize(Roles = "EventOrganizer")]
        public async Task<IActionResult> GetEventAttendance(int eventId)
        {
            var organizerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var ev = await _db.Events
                .FirstOrDefaultAsync(e => e.Id == eventId && e.OrganizerId == organizerId);

            if (ev == null)
                return Unauthorized("You can only view attendance for your own events.");

            var attendance = await _db.EventAttendances
                .Where(a => a.EventId == eventId)
                .Include(a => a.User)
                .OrderByDescending(a => a.ScanTimestamp)
                .Select(a => new {
                    a.Id,
                    a.ScanTimestamp,
                    a.Latitude,
                    a.Longitude,
                    a.IsValidLocation,
                    UserName = a.User.FullName,
                    UserEmail = a.User.Email
                })
                .ToListAsync();

            return Ok(attendance);
        }
        
        [HttpGet("my-attendance")]
        [Authorize(Roles = "Attendee")]
        public async Task<IActionResult> GetMyAttendance()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var history = await _db.EventAttendances
                .Where(a => a.UserId == userId)
                .Include(a => a.Event)
                .OrderByDescending(a => a.ScanTimestamp)
                .Select(a => new {
                    a.Id,
                    a.ScanTimestamp,
                    a.IsValidLocation,
                    EventId = a.Event.Id,
                    EventTitle = a.Event.Title,
                    EventDate = a.Event.StartDate,
                    EventDescription = a.Event.Description
                })
                .ToListAsync();

            return Ok(history);
        }


    }
}
