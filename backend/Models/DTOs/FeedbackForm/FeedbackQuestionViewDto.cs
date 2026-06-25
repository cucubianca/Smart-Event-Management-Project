namespace WebApplication1.Models.DTOs.FeedbackForm{
    public class FeedbackQuestionViewDto
{
    public int Id { get; set; }
    public string Text { get; set; } = string.Empty;
    public string Type { get; set; } = "text";
    public List<string>? Options { get; set; }
}}