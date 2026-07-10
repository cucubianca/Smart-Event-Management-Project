public class FeedbackQuestionResultDto
{
    public int QuestionId { get; set; }
    public string Text { get; set; } = string.Empty;
    public string Type { get; set; } = "text";

    public List<string>? TextAnswers { get; set; }              // for "text"
    public Dictionary<string, int>? OptionCounts { get; set; }  // for "multiple"

    public double? AverageRating { get; set; }                  // for "rating"

    public Dictionary<string, int>? RatingCounts { get; set; }  // for "rating"

    public List<object>? SentimentAnswers { get; set; } // for "sentiment"
    public int? PositiveCount    { get; set; }
    public int? NegativeCount    { get; set; }
    public double? PositivePercent { get; set; }
    public double? NegativePercent { get; set; }
}
