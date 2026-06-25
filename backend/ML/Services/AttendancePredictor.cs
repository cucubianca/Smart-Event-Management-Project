using Microsoft.ML;
using WebApplication1;

public class AttendancePredictor
{
    private readonly PredictionEngine<AttendancePredictionInput, AttendancePredictionOutput> _engine;

    public AttendancePredictor(IWebHostEnvironment env)
    {
        var ml = new MLContext();
        var modelPath = Path.Combine(env.ContentRootPath, "Models", "attendanceModel.zip");

        if (!File.Exists(modelPath))
            throw new Exception("Model not trained yet.");

        var model = ml.Model.Load(modelPath, out _);
        _engine = ml.Model.CreatePredictionEngine<AttendancePredictionInput, AttendancePredictionOutput>(model);
    }

    public AttendancePredictionOutput Predict(AttendancePredictionInput input)
    {
        return _engine.Predict(input);
    }
}
