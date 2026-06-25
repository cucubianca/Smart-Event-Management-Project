namespace WebApplication1.Models.DTOs.FeedbackForm{
    public class SubmitFeedbackDto
{
    public List<FeedbackAnswerDto> Answers { get; set; } = new();
    
}
}