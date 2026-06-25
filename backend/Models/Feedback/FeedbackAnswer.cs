using WebApplication1.Models;

public class FeedbackAnswer
{
    public int Id { get; set; }

    public int QuestionId { get; set; }
    public FeedbackQuestion Question { get; set; }

    public string UserId { get; set; } = string.Empty;
    public SystemUser User { get; set; }

    public string Answer { get; set; } = string.Empty; // text, selected option, or "1–5"

    // ADD THIS
    public int? EventId { get; set; }
    public Event Event { get; set; }
}