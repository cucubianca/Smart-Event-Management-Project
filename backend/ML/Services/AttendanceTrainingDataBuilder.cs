using Microsoft.EntityFrameworkCore;
using WebApplication1;

public class AttendanceTrainingDataBuilder
{
    private readonly ApplicationDbContext _db;

    public AttendanceTrainingDataBuilder(ApplicationDbContext db)
    {
        _db = db;
    }

    public async Task<List<AttendanceTrainingRow>> BuildAsync()
    {
        var rows = new List<AttendanceTrainingRow>();

        var registrations = await _db.EventRegistrations
            .Include(r => r.Event)
            .ToListAsync();

        foreach (var reg in registrations)
        {
            var userId = reg.AttendeeId;
            var ev = reg.Event;

            // Label: did the user attend this event?
            bool attended = await _db.EventAttendances
                .AnyAsync(a => a.EventId == ev.Id && a.UserId == userId);

            // Global stats
            int totalRegistered = await _db.EventRegistrations
                .CountAsync(r => r.AttendeeId == userId);

            int totalAttended = await _db.EventAttendances
                .CountAsync(a => a.UserId == userId);

            float globalRate = totalRegistered == 0
                ? 0
                : (float)totalAttended / totalRegistered;

            // Organizer-specific stats
            int orgRegistered = await _db.EventRegistrations
                .CountAsync(r => r.AttendeeId == userId && r.Event.OrganizerId == ev.OrganizerId);

            int orgAttended = await _db.EventAttendances
                .CountAsync(a => a.UserId == userId && a.Event.OrganizerId == ev.OrganizerId);

            float orgRate = orgRegistered == 0
                ? 0
                : (float)orgAttended / orgRegistered;

            rows.Add(new AttendanceTrainingRow
            {
                Label = attended,

                GlobalAttendanceRate = globalRate,
                OrganizerAttendanceRate = orgRate,
                PastEventsAttended = totalAttended,
                PastEventsRegistered = totalRegistered,

                EventCapacity = ev.Capacity,
                EventDayOfWeek = (float)ev.StartDate.DayOfWeek,
                EventHour = ev.StartDate.Hour
            });
        }

        return rows;
    }
}
