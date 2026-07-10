import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { useParams, useNavigate } from "react-router-dom";

export default function FeedbackForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(null);
  const [answers, setAnswers] = useState({});

  useEffect(() => {
    api.get(`/feedback/${id}/feedback`).then((res) => {
      setForm(res.data);
    });
  }, [id]);

  const setAnswer = (questionId, value) => {
    setAnswers({ ...answers, [questionId]: value });
  };

  const submit = async () => {
    const payload = {
      answers: Object.entries(answers).map(([questionId, answer]) => ({
        questionId: Number(questionId),
        answer
      }))
    };

  try {
    await api.post(`/feedback/${id}/feedback/submit`, payload);
    alert("Thank you for your feedback!");
    navigate("/attendee/my-events"); 
  } catch (err) {
    const msg = err.response?.data;

    if (msg === "You already submitted feedback for this event.") {
      alert("You already submitted feedback for this event.");
      navigate("/attendee/my-events");
      return;
    }

    alert("Submission failed: " + msg);
    console.error(err);
  }
};

  if (!form) return <p>Loading...</p>;

  return (
    <div className="attendee-page">
      <h1>Feedback Questionnaire</h1>

      {form.questions.map((q) => (
        <div key={q.id} className="attendee-card">
          <p><strong>{q.text}</strong></p>

          {q.type === "text" && (
            <textarea
              className="organizer-input"
              onChange={(e) => setAnswer(q.id, e.target.value)}
            />
          )}

          {q.type === "sentiment" && (
            <textarea
              className="organizer-input"
              onChange={(e) => setAnswer(q.id, e.target.value)}
            />
          )}

          {q.type === "multiple" && (
            q.options.map((opt) => (
              <label key={opt} style={{ display: "block" }}>
                <input
                  type="radio"
                  name={`q-${q.id}`}
                  value={opt}
                  onChange={(e) => setAnswer(q.id, e.target.value)}
                />
                {opt}
              </label>
            ))
          )}

          {q.type === "rating" && (
            <select
              className="organizer-input"
              onChange={(e) => setAnswer(q.id, e.target.value)}
            >
              <option value="">Select rating</option>
              {[1,2,3,4,5].map(n => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          )}
        </div>
      ))}

      <button className="organizer-btn" onClick={submit}>
        Submit Feedback
      </button>
    </div>
  );
}
