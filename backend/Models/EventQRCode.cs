using System;

namespace WebApplication1.Models
{
    public class EventQRCode
    {
        public int Id { get; set; }

        public int EventId { get; set; }
        public Event Event { get; set; }

        public string Token { get; set; } = string.Empty;

        public DateTime ExpirationTime { get; set; }
    }
}
