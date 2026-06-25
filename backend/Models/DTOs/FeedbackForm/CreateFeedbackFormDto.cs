namespace WebApplication1.Models.DTOs.FeedbackForm
{
public class CreateFeedbackFormDto
{
    public List<FeedbackQuestionDto> Questions { get; set; } = new();
}}