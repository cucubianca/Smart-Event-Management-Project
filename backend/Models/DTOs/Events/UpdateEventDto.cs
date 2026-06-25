using System;

namespace WebApplication1.Models.DTOs.Events
{
    public class UpdateEventDto
    {
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public DateTime StartDate { get; set; }
        public string Location { get; set; } = string.Empty;
        public int Capacity { get; set; }

        public double LocationRadiusMeters { get; set; }
        public int DefaultQrDurationMinutes { get; set; }
        public DateTime? RegistrationDeadline { get; set; } 
    }
}
