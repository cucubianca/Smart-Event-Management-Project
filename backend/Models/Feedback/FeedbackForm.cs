using WebApplication1.Models;

public class FeedbackForm
{
    public int Id { get; set; }

    public int EventId { get; set; }
    public Event Event { get; set; }

    public ICollection<FeedbackQuestion> Questions { get; set; } = new List<FeedbackQuestion>();
}