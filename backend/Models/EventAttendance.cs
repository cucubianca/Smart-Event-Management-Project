using System;

namespace WebApplication1.Models
{
    public class EventAttendance
    {
        public int Id { get; set; }

        public int EventId { get; set; }
        public Event Event { get; set; }

        public string UserId { get; set; }
        public SystemUser User { get; set; }

        public DateTime ScanTimestamp { get; set; }

        public double Latitude { get; set; }
        public double Longitude { get; set; }

        public bool IsValidLocation { get; set; }
    }
}
