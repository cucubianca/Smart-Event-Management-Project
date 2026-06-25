// Models/EventQuestion.cs
using WebApplication1.Models;

public class EventQuestion
{
    public int Id { get; set; }

    public int EventId { get; set; }
    public Event Event { get; set; }

    public string UserId { get; set; }
    public SystemUser User { get; set; }

    public string QuestionText { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public bool IsAnonymous { get; set; }

}
