using Microsoft.ML;
using WebApplication1;

public class AttendanceModelTrainer
{
    private readonly ApplicationDbContext _db;
    private readonly AttendanceTrainingDataBuilder _builder;
    private readonly string _modelPath;

    public AttendanceModelTrainer(  ApplicationDbContext db,
                                    AttendanceTrainingDataBuilder builder,
                                    IWebHostEnvironment env)
    {
        _db = db;
        _builder = builder;
        _modelPath = Path.Combine(env.ContentRootPath, "Models", "attendanceModel.zip");
    }
    public async Task TrainAndSaveAsync()
    {
        var ml = new MLContext();

        // 1. Build training data from DB
        var rows = await _builder.BuildAsync();
        if (!rows.Any())
            return; 

        var data = ml.Data.LoadFromEnumerable(rows);

        // 2. Define pipeline
        var pipeline = ml.Transforms.Concatenate("Features",
                nameof(AttendanceTrainingRow.GlobalAttendanceRate),
                nameof(AttendanceTrainingRow.OrganizerAttendanceRate),
                nameof(AttendanceTrainingRow.PastEventsAttended),
                nameof(AttendanceTrainingRow.PastEventsRegistered),
                nameof(AttendanceTrainingRow.EventCapacity),
                nameof(AttendanceTrainingRow.EventDayOfWeek),
                nameof(AttendanceTrainingRow.EventHour))
            .Append(ml.BinaryClassification.Trainers.SdcaLogisticRegression(
                new Microsoft.ML.Trainers.SdcaLogisticRegressionBinaryTrainer.Options
                {
                    L2Regularization = 0.1f
                }));

        // 3. Train
        var model = pipeline.Fit(data);

        // 4. Ensure folder exists
        Directory.CreateDirectory(Path.GetDirectoryName(_modelPath)!);

        // 5. Save model
        ml.Model.Save(model, data.Schema, _modelPath);
    }
}
