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
    }
}
