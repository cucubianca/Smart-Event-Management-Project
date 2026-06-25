namespace WebApplication1.Models.DTOs.FeedbackForm{
    public class FeedbackQuestionDto
{
    public string Text { get; set; } = string.Empty;
    public string Type { get; set; } = "text"; // "text", "multiple", "rating"
    public List<string>? Options { get; set; } // only for "multiple"
}}