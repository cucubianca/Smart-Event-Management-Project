using Microsoft.EntityFrameworkCore;
using WebApplication1;
using WebApplication1.Models;

public class AttendanceFeatureBuilder
{
    private readonly ApplicationDbContext _db;

    public AttendanceFeatureBuilder(ApplicationDbContext db)
    {
        _db = db;
    }

    public async Task<Dictionary<string, AttendanceStats>> BuildStatsForUsersAsync(
        List<string> userIds,
        string organizerId,
        int excludeEventId)
    {
        var totalRegistered = await _db.EventRegistrations
            .Where(r => userIds.Contains(r.AttendeeId) && r.EventId != excludeEventId)
            .GroupBy(r => r.AttendeeId)
            .Select(g => new { UserId = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.UserId, x => x.Count);

        var totalAttended = await _db.EventAttendances
            .Where(a => userIds.Contains(a.UserId)&& a.EventId != excludeEventId)
            .GroupBy(a => a.UserId)
            .Select(g => new { UserId = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.UserId, x => x.Count);

        var orgRegistered = await _db.EventRegistrations
            .Where(r => userIds.Contains(r.AttendeeId) 
         && r.Event.OrganizerId == organizerId
         && r.EventId != excludeEventId)
            .GroupBy(r => r.AttendeeId)
            .Select(g => new { UserId = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.UserId, x => x.Count);

        var orgAttended = await _db.EventAttendances
            .Where(a => userIds.Contains(a.UserId) && a.Event.OrganizerId == organizerId && a.EventId != excludeEventId)
            .GroupBy(a => a.UserId)
            .Select(g => new { UserId = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.UserId, x => x.Count);

        var result = new Dictionary<string, AttendanceStats>();
        foreach (var userId in userIds)
        {
            result[userId] = new AttendanceStats
            {
                TotalRegistered = totalRegistered.GetValueOrDefault(userId),
                TotalAttended   = totalAttended.GetValueOrDefault(userId),
                OrgRegistered   = orgRegistered.GetValueOrDefault(userId),
                OrgAttended     = orgAttended.GetValueOrDefault(userId)
            };
        }
        return result;
    }

    public AttendancePredictionInput BuildFeatures(AttendanceStats stats, Event ev)
    {
        float globalRate = stats.TotalRegistered == 0
            ? 0
            : (float)stats.TotalAttended / stats.TotalRegistered;

        float orgRate = stats.OrgRegistered == 0
            ? 0
            : (float)stats.OrgAttended / stats.OrgRegistered;

        return new AttendancePredictionInput
        {
            GlobalAttendanceRate    = globalRate,
            OrganizerAttendanceRate = orgRate,
            PastEventsAttended      = stats.TotalAttended,
            PastEventsRegistered    = stats.TotalRegistered,
            EventCapacity           = ev.Capacity,
            EventDayOfWeek          = (float)ev.StartDate.DayOfWeek,
            EventHour               = ev.StartDate.Hour
        };
    }
}

public class AttendanceStats
{
    public int TotalRegistered { get; set; }
    public int TotalAttended { get; set; }
    public int OrgRegistered { get; set; }
    public int OrgAttended { get; set; }
}