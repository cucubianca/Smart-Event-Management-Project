using Microsoft.EntityFrameworkCore;
using WebApplication1;

public class AttendanceTrainingDataBuilder
{
    private readonly ApplicationDbContext _db;
    private readonly AttendanceFeatureBuilder _features;

    public AttendanceTrainingDataBuilder(ApplicationDbContext db, AttendanceFeatureBuilder features)
    {
        _db = db;
        _features= features;
    }

    public async Task<List<AttendanceTrainingRow>> BuildAsync()
    {
        var rows = new List<AttendanceTrainingRow>();

        var registrations = await _db.EventRegistrations
            .Include(r => r.Event)
            .ToListAsync();

        //all (EventId, UserId) pairs that attended
        var attendedPairs = await _db.EventAttendances
            .Select(a => new { a.EventId, a.UserId })
            .ToListAsync();

        var attendedSet = attendedPairs
            .Select(a => (a.EventId, a.UserId))
            .ToHashSet();

        //stats per (userId, organizerId), grouped by organizer 
        var statsCache = new Dictionary<(string UserId, int EventId), AttendanceStats>();
        var registrationsByOrganizer = registrations.GroupBy(r => r.Event.OrganizerId);

        foreach (var orgGroup in registrationsByOrganizer)
        {
            var organizerId = orgGroup.Key;
            var eventsForThisOrganizer = orgGroup.Select(r => r.Event).Distinct();
            foreach (var ev in eventsForThisOrganizer)
    {
        var userIdsForEvent = orgGroup.Where(r => r.EventId == ev.Id)
                                       .Select(r => r.AttendeeId).Distinct().ToList();

        var stats = await _features.BuildStatsForUsersAsync(userIdsForEvent, organizerId, ev.Id);

        foreach (var kvp in stats)
            statsCache[(kvp.Key, ev.Id)] = kvp.Value; 
    }
        }

        foreach (var reg in registrations)
        {
            var userId = reg.AttendeeId;
            var ev = reg.Event;

            bool attended = attendedSet.Contains((ev.Id, userId));

            var stats = statsCache[(userId, ev.Id)];
            var input = _features.BuildFeatures(stats, ev);

            rows.Add(new AttendanceTrainingRow
            {
                Label = attended,
                GlobalAttendanceRate    = input.GlobalAttendanceRate,
                OrganizerAttendanceRate = input.OrganizerAttendanceRate,
                PastEventsAttended      = input.PastEventsAttended,
                PastEventsRegistered    = input.PastEventsRegistered,
                EventCapacity           = input.EventCapacity,
                EventDayOfWeek          = input.EventDayOfWeek,
                EventHour               = input.EventHour
            });
        }

        return rows;
    }
}
