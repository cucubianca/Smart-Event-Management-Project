namespace WebApplication1.Models
{
    public class EventRegistration
    {
        public int Id { get; set; }

        public string AttendeeId { get; set; }
        public SystemUser Attendee { get; set; }

        public int EventId { get; set; }
        public Event Event { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    }
}
