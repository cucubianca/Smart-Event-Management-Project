using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using WebApplication1.Models;
using WebApplication1.Models.DTOs.Events;
using WebApplication1.Services.Interfaces;
using WebApplication1.Models.DTOs.Attendance;
using WebApplication1.Models.DTOs.FeedbackForm;
using WebApplication1.Utils;
using System.Text.Json;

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
                OrganizerId = organizerId,
                LocationRadiusMeters = dto.LocationRadiusMeters,
                DefaultQrDurationMinutes = dto.DefaultQrDurationMinutes,
                RegistrationDeadline = dto.RegistrationDeadline

            };

            _db.Events.Add(ev);
            await _db.SaveChangesAsync();

            return Ok(ev);
        }
    
        [HttpPost("{eventId}/duplicate")]
        public async Task<IActionResult> DuplicateEvent(int eventId)
        {

            var original = await _db.Events
                .Include(e => e.Questions)
                .FirstOrDefaultAsync(e => e.Id == eventId);

            if (original == null)
                return NotFound("Event not found");

            var duplicate = new Event
            {
                Title = original.Title + " (Copy)",
                Description = original.Description,
                Location = original.Location,
                LocationRadiusMeters=original.LocationRadiusMeters,
                Capacity = original.Capacity,

                StartDate = original.StartDate.AddDays(7),
                
                OrganizerId = original.OrganizerId,
                RegistrationDeadline = original.RegistrationDeadline
            };

            _db.Events.Add(duplicate);
            await _db.SaveChangesAsync();

            return Ok(new { newEventId = duplicate.Id });
        }

        [HttpPost("{eventId}/upload-itinerary")]
        [Authorize(Roles = "EventOrganizer")]
        public async Task<IActionResult> UploadItinerary(int eventId, IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest("No file uploaded.");

            if (!file.ContentType.Equals("application/pdf"))
                return BadRequest("Only PDF files are allowed.");

            var organizerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var ev = await _db.Events
                .FirstOrDefaultAsync(e => e.Id == eventId && e.OrganizerId == organizerId);

            if (ev == null)
                return Unauthorized("You can only upload itineraries for your own events.");

            var folder = Path.Combine("wwwroot", "itineraries");
            if (!Directory.Exists(folder))
                Directory.CreateDirectory(folder);

            var fileName = $"itinerary_{eventId}_{Guid.NewGuid()}.pdf";
            var filePath = Path.Combine(folder, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            ev.ItineraryPdfPath = $"/itineraries/{fileName}";
            await _db.SaveChangesAsync();

            return Ok(new { message = "Itinerary uploaded.", path = ev.ItineraryPdfPath });
        }
        [HttpGet("{eventId}/itinerary")]
        public async Task<IActionResult> GetItinerary(int eventId)
        {
            var ev = await _db.Events.FindAsync(eventId);

            if (ev == null || string.IsNullOrEmpty(ev.ItineraryPdfPath))
                return NotFound("No itinerary uploaded.");

            var filePath = Path.Combine("wwwroot", ev.ItineraryPdfPath.TrimStart('/'));

            if (!System.IO.File.Exists(filePath))
                return NotFound("File missing.");

            return PhysicalFile(filePath, "application/pdf");
        }


        [HttpGet("my-events")]
        [Authorize(Roles = "EventOrganizer")]
         public async Task<IActionResult> GetMyEvents()
        {
            var organizerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var events = await _db.Events
                .Where(e => e.OrganizerId == organizerId) 
                .ToListAsync();

            return Ok(events.Select(e => new {
                e.Id,
                e.Title,
                e.Description,
                e.StartDate,
                e.Location,
                e.Capacity,
                e.ItineraryPdfPath,
                e.RegistrationDeadline   // ⭐ REQUIRED
            }));
        }

       
        [HttpGet("{id}")]
        [Authorize]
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
                ev.LocationRadiusMeters,
                ev.Capacity,
                OrganizerName = ev.Organizer.FullName,
                ev.RegistrationDeadline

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
            ev.LocationRadiusMeters = dto.LocationRadiusMeters;
            ev.DefaultQrDurationMinutes = dto.DefaultQrDurationMinutes;
            ev.RegistrationDeadline = dto.RegistrationDeadline;

            await _db.SaveChangesAsync();
            return Ok(ev);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "EventOrganizer")]
        public async Task<IActionResult> DeleteEvent(int id)
        {
            var organizerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var ev = await _db.Events
                .FirstOrDefaultAsync(e => e.Id == id && e.OrganizerId == organizerId);

            if (ev == null)
                return NotFound("Event not found or not yours.");

            // 1. Registrations
            var registrations = await _db.EventRegistrations
                .Where(r => r.EventId == id)
                .ToListAsync();
            _db.EventRegistrations.RemoveRange(registrations);

            // 2. Attendance
            var attendance = await _db.EventAttendances
                .Where(a => a.EventId == id)
                .ToListAsync();
            _db.EventAttendances.RemoveRange(attendance);

            // 3. Q&A
            var questions = await _db.EventQuestions
                .Where(q => q.EventId == id)
                .ToListAsync();
            _db.EventQuestions.RemoveRange(questions);

            // 4. Feedback forms
            var forms = await _db.FeedbackForms
                .Where(f => f.EventId == id)
                .ToListAsync();

            foreach (var form in forms)
            {
                var fQuestions = await _db.FeedbackQuestions
                    .Where(q => q.FormId == form.Id)
                    .ToListAsync();

                var fAnswers = await _db.FeedbackAnswers
                    .Where(a => a.EventId == id)
                    .ToListAsync();

                _db.FeedbackAnswers.RemoveRange(fAnswers);
                _db.FeedbackQuestions.RemoveRange(fQuestions);
            }

            _db.FeedbackForms.RemoveRange(forms);

            // 5. QR codes
            var qrCodes = await _db.EventQRCodes
                .Where(q => q.EventId == id)
                .ToListAsync();
            _db.EventQRCodes.RemoveRange(qrCodes);

            // 6. Delete event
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
            ev.LocationRadiusMeters = dto.LocationRadiusMeters;
            ev.DefaultQrDurationMinutes = dto.DefaultQrDurationMinutes;
            ev.RegistrationDeadline = dto.RegistrationDeadline;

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
                    OrganizerName = e.Organizer.FullName,
                    e.ItineraryPdfPath,
                    e.RegistrationDeadline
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
            ev.LocationRadiusMeters = dto.LocationRadiusMeters;
            ev.DefaultQrDurationMinutes = dto.DefaultQrDurationMinutes;
            ev.RegistrationDeadline = dto.RegistrationDeadline;

            await _db.SaveChangesAsync();
            return Ok(ev);
        }

        [HttpDelete("admin-delete/{id}")]
        [Authorize(Roles = "Administrator")]
        public async Task<IActionResult> AdminDeleteEvent(int id)
        {
            try
            {
                // 1. Delete attendance
                var attendances = _db.EventAttendances.Where(a => a.EventId == id);
                _db.EventAttendances.RemoveRange(attendances);

                // 2. Delete registrations
                var registrations = _db.EventRegistrations.Where(r => r.EventId == id);
                _db.EventRegistrations.RemoveRange(registrations);

                // 3. Delete QR codes
                var qrs = _db.EventQRCodes.Where(q => q.EventId == id);
                _db.EventQRCodes.RemoveRange(qrs);

                // 4. Delete Q&A questions
                var questions = _db.EventQuestions.Where(q => q.EventId == id);
                _db.EventQuestions.RemoveRange(questions);

                // 5. Delete feedback (correct structure)
                var forms = _db.FeedbackForms.Where(f => f.EventId == id);

                foreach (var form in forms)
                {
                    var fQuestions = _db.FeedbackQuestions.Where(q => q.FormId == form.Id);
                    var fAnswers = _db.FeedbackAnswers.Where(a => a.EventId == id);

                    _db.FeedbackAnswers.RemoveRange(fAnswers);
                    _db.FeedbackQuestions.RemoveRange(fQuestions);
                }

                _db.FeedbackForms.RemoveRange(forms);

                // 6. Delete the event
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
                    OrganizerName = e.Organizer.FullName,
                    e.ItineraryPdfPath,
                    e.RegistrationDeadline
                })
                .ToListAsync();

            return Ok(events);
        }
    }
}
