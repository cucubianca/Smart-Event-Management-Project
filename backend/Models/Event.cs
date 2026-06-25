using System;
using System.ComponentModel.DataAnnotations;

namespace WebApplication1.Models
{
    public class Event
    {
        public int Id { get; set; }

        [Required]
        public string Title { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        [Required]
        public DateTime StartDate { get; set; }

        public string Location { get; set; } = string.Empty;

        public int Capacity { get; set; }

        public string OrganizerId { get; set; } = string.Empty;
        public SystemUser Organizer { get; set; }
        public double LocationRadiusMeters { get; set; } = 500; // default
        public int DefaultQrDurationMinutes { get; set; } = 240; // default 4 hours
        public string? ItineraryPdfPath { get; set; }
        public ICollection<EventQuestion> Questions { get; set; }
        public DateTime? RegistrationDeadline { get; set; }

    }
}
