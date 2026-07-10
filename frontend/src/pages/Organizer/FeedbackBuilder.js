import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { useParams, useNavigate } from "react-router-dom";

export default function FeedbackBuilder() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);

  const addQuestion = () => {
    setQuestions([
      ...questions,
      { text: "", type: "text", options: [] }
    ]);
  };

  const updateQuestion = (index, field, value) => {
    const updated = [...questions];
    updated[index][field] = value;
    setQuestions(updated);
  };

  const addOption = (index) => {
    const updated = [...questions];
    updated[index].options.push("");
    setQuestions(updated);
  };

  const updateOption = (qIndex, oIndex, value) => {
    const updated = [...questions];
    updated[qIndex].options[oIndex] = value;
    setQuestions(updated);
  };

  const removeQuestion = (index) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };
 
  useEffect(() => {
    async function check() {
      try{
      const eventRes = await api.get(`/event/${id}`);
      const event = eventRes.data;

      if (new Date(event.startDate) > new Date()) {
        alert("You cannot create a feedback form for an event that has not happened yet.");
        navigate("/organizer/manage-events");
        return;
      }
      
      try {
      await api.get(`/feedback/${id}/feedback`);
      alert("A feedback form already exists for this event.");
      navigate("/organizer/manage-events");
      return;
      } catch (err) {
        const status = err.response?.status;
        const msg = err.response?.data;

        if (status === 400) {
          alert(msg || "Feedback cannot be created for a future event.");
          navigate("/organizer/manage-events");
          return;
        }

        if (status === 404) {
          return;
        }
       } }catch (err) {
      alert("Unable to load event details.");
      navigate("/organizer/manage-events");
      }
    }
    check();
  }, [id, navigate]);
  
const saveForm = async () => {
  const cleaned = questions.map(q => ({
      text: q.type === "sentiment" ? "Describe your overall experience at this event." : q.text?.trim() || "",
      type: q.type || "text",
      options: q.type === "multiple" ? q.options.filter(o => o.trim() !== "") : null
  }));

  for (const q of cleaned) {
    if (!q.text) {
      alert("Every question must have text.");
      return;
    }

    if (!q.type) {
      alert("Every question must have a type.");
      return;
    }

    if (q.type === "multiple") {
      if (!q.options || q.options.length === 0) {
        alert("Multiple choice questions must have at least one option.");
        return;
      }
    }
  }

  try {
    await api.post(`/feedback/${id}/feedback/create`, { questions: cleaned });
    alert("Feedback form created!");
    navigate(`/organizer/manage-events`);
  } catch (err) {
    console.error("Backend error:", err.response?.data || err);
    alert("Failed to create feedback form.");
  }
};
  
  return (
    <div className="organizer-page">
      <h1>Feedback Questionnaire</h1>

      {questions.map((q, index) => (
        <div key={index} className="organizer-card">
          <select
            className="organizer-input"
            value={q.type}
            onChange={(e) => {
              const newType = e.target.value;
              const updated = [...questions];
              updated[index].type = newType;
              if (newType === "sentiment") {
                updated[index].text = "Describe your overall experience at this event.";
              }
              setQuestions(updated);
            }}
          >
            <option value="text">Free Answer</option>
            <option value="multiple">Multiple Choice</option>
            <option value="rating">Rating (1–5)</option>
            <option value="sentiment">Experience</option>
          </select>
          
          {q.type !== "sentiment" && (
            <input
              className="organizer-input"
              placeholder="Question text"
              value={q.text}
              onChange={(e) => updateQuestion(index, "text", e.target.value)}
            />
          )}
          {q.type === "sentiment" && (
          <div style={{
              padding: "14px 14px",
              background: "rgba(255, 255, 255, 0.05)",
              border: "2px solid rgba(255, 255, 255, 0.35)",
              borderRadius: "10px",
              fontSize: "13px",
              color: "#c7d2fe",
              marginTop: "8px",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
              marginBottom:"10px"

            }}>
            Fixed question: <strong style={{ color: "#f3f4f6" }}>
              "Describe your overall experience at this event."
            </strong>
            <br />
            <span style={{ opacity: 0.7 }}>
              Answers will be analyzed for positive/negative sentiment.
            </span>
          </div>
          )}
          {q.type === "multiple" && (
            <div>
              {q.options.map((opt, oIndex) => (
                <input
                  key={oIndex}
                  className="organizer-input"
                  placeholder={`Option ${oIndex + 1}`}
                  value={opt}
                  onChange={(e) => updateOption(index, oIndex, e.target.value)}
                />
              ))}
              <button className="organizer-btn" onClick={() => addOption(index)}>
                + Add Option
              </button>
            </div>
          )}

          <button className="organizer-btn" onClick={() => removeQuestion(index)}>
            Delete Question
          </button>
        </div>
      ))}

      <button className="organizer-btn" onClick={addQuestion}>
        + Add Question
      </button>

      {questions.length > 0 && (
        <button className="organizer-btn" onClick={saveForm}>
          Save Questionnaire
        </button>
      )}
    </div>
  );
}
