using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WebApplication1.Models;
using WebApplication1.Models.DTOs.Attendance;
using WebApplication1.Services.Interfaces;
using WebApplication1.Utils;

namespace WebApplication1.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AttendanceController : ControllerBase
    {
        private readonly ApplicationDbContext _db;
        public AttendanceController(ApplicationDbContext db)
        {
             _db = db;
        }

        [HttpPost("validate-attendance")]
        [Authorize(Roles = "Attendee")]
        public async Task<IActionResult> ValidateAttendance(
            [FromBody] ScanAttendanceDto dto,
            [FromServices] IGeoService geoService)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var qr = await _db.EventQRCodes
                .Include(q => q.Event)
                .FirstOrDefaultAsync(q => q.Token == dto.Token);

            if (qr == null)
                return BadRequest("Invalid QR token");

            if (qr.ExpirationTime < DateTime.UtcNow)
                return BadRequest("QR code expired");

            bool registered = await _db.EventRegistrations
                .AnyAsync(r => r.EventId == qr.EventId && r.AttendeeId == userId);

            if (!registered)
                return BadRequest("User is not registered for this event");

            var parts = qr.Event.Location.Split(',');

            if (parts.Length != 2 ||
                !double.TryParse(parts[0], System.Globalization.NumberStyles.Any, System.Globalization.CultureInfo.InvariantCulture, out double eventLat) ||
                !double.TryParse(parts[1], System.Globalization.NumberStyles.Any, System.Globalization.CultureInfo.InvariantCulture, out double eventLon))
            {
                return BadRequest($"Invalid event location format: '{qr.Event.Location}'");
            }

            double distance = geoService.CalculateDistance(eventLat, eventLon, dto.Latitude, dto.Longitude);

            bool isValid = distance <= qr.Event.LocationRadiusMeters;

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

            if (!isValid)
                 return Ok(new { success = false, message = $"Attendance rejected. You are {distance:F2} meters too far from the event location." });

            return Ok($"Attendance validated. You are {distance:F2} meters away from the event location.");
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

        [HttpGet("{eventId}/attendance-stream")]
        [Authorize(Roles = "EventOrganizer")]
        public async Task StreamAttendance(int eventId)
        {
            var token = HttpContext.Request.Query["access_token"];

            if (!string.IsNullOrEmpty(token))
            {
                HttpContext.Request.Headers["Authorization"] = "Bearer " + token;
            }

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

            int lastId = await _db.EventAttendances
            .Where(a => a.EventId == eventId)
            .MaxAsync(a => (int?)a.Id) ?? 0;

            while (!HttpContext.RequestAborted.IsCancellationRequested)
            {
                var newRecords = await _db.EventAttendances
                    .Where(a => a.EventId == eventId && a.Id > lastId)
                    .Include(a => a.User)
                    .OrderBy(a => a.Id)
                    .ToListAsync();

                if (newRecords.Any())
                {
                    lastId = newRecords.Max(a => a.Id);

                    var payload = newRecords.Select(a => new {
                        a.Id,
                        a.ScanTimestamp,
                        a.Latitude,
                        a.Longitude,
                        a.IsValidLocation,
                        UserName = a.User.FullName,
                        UserEmail = a.User.Email
                    });
                    var jsonOptions = new System.Text.Json.JsonSerializerOptions
                    {
                        PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase
                    };

                    string json = System.Text.Json.JsonSerializer.Serialize(payload, jsonOptions);

                    await Response.WriteAsync($"data: {json}\n\n");
                    await Response.Body.FlushAsync();
                }

                await Task.Delay(2000);
            }
        }

        [HttpGet("{eventId}/attendance/export-pdf")]
        [Authorize]
        public async Task<IActionResult> ExportAttendancePdf(int eventId)
        {
            var records = await _db.EventAttendances
                .Where(a => a.EventId == eventId)
                .Include(a => a.User)
                .ToListAsync();

            byte[] pdfBytes = AttendanceExportHelper.GeneratePdf(records);

            return File(pdfBytes, "application/pdf", $"attendance_{eventId}.pdf");
        }

        [HttpGet("{eventId}/attendance/export-excel")]
        [Authorize]
        public async Task<IActionResult> ExportAttendanceExcel(int eventId)
        {
            var records = await _db.EventAttendances
                .Where(a => a.EventId == eventId)
                .Include(a => a.User)
                .ToListAsync();

            byte[] excelBytes = AttendanceExportHelper.GenerateExcel(records);

            return File(excelBytes, 
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                $"attendance_{eventId}.xlsx");
        }

        [HttpPost("{eventId}/generate-qr")]
        [Authorize(Roles = "EventOrganizer")]
        public async Task<IActionResult> GenerateQr(int eventId, [FromBody] GenerateQrDto dto,[FromServices] IQrService qrService)
        {
            string token = Guid.NewGuid().ToString();

            var qr = new EventQRCode
            {
                EventId = eventId,
                Token = token,
                ExpirationTime = dto.ExpirationTime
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
                qrBase64,
                expiration = qr.ExpirationTime
            });
        }
    }
    }