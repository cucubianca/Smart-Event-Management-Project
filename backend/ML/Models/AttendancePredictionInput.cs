public class AttendancePredictionInput
{
    public float GlobalAttendanceRate { get; set; }
    public float OrganizerAttendanceRate { get; set; }
    public float PastEventsAttended { get; set; }
    public float PastEventsRegistered { get; set; }

    public float EventCapacity { get; set; }
    public float EventDayOfWeek { get; set; }
    public float EventHour { get; set; }
}