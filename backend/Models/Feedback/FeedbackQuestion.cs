public class FeedbackQuestion
{
    public int Id { get; set; }

    public int FormId { get; set; }
    public FeedbackForm Form { get; set; }
    public string Text { get; set; } = string.Empty; // question text
    public string Type { get; set; } = "text";       // "text", "multiple", "rating", "sentiment"
    // For multiple choice questions; store as JSON in DB
    public string? OptionsJson { get; set; }
}