namespace WebApplication1.Models.DTOs.FeedbackForm{
public class FeedbackFormViewDto
{
    public int FormId { get; set; }
    public List<FeedbackQuestionViewDto> Questions { get; set; } = new();
}}