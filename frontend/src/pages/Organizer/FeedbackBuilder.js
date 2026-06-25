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
         // Get event details first
      const eventRes = await api.get(`/event/${id}`);
      const event = eventRes.data;

      // Check if event is in the future
      if (new Date(event.startDate) > new Date()) {
        alert("You cannot create a feedback form for an event that has not happened yet.");
        navigate("/organizer/manage-events");
        return;
      }
      
      try {
      // If this succeeds → a form already exists
      await api.get(`/feedback/${id}/feedback`);

      alert("A feedback form already exists for this event.");
      navigate("/organizer/manage-events");
      return;
      } catch (err) {
        const status = err.response?.status;
        const msg = err.response?.data;

        if (status === 400) {
          // Event in the future or other backend rule
          alert(msg || "Feedback cannot be created for this event.");
          navigate("/organizer/manage-events");
          return;
        }

        if (status === 404) {
          // No form exists means OK to continue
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
  // Clean the questions before sending
  const cleaned = questions.map(q => ({
    text: q.text?.trim() || "",
    type: q.type || "text",
    options: q.type === "multiple"
      ? q.options.filter(o => o.trim() !== "")
      : null
  }));

  // Validation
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
  console.log(JSON.stringify(cleaned, null, 2));

};


  
  return (
    <div className="organizer-page">
      <h1>Feedback Questionnaire</h1>

      {questions.map((q, index) => (
        <div key={index} className="organizer-card">
          <input
            className="organizer-input"
            placeholder="Question text"
            value={q.text}
            onChange={(e) => updateQuestion(index, "text", e.target.value)}
          />

          <select
            className="organizer-input"
            value={q.type}
            onChange={(e) => updateQuestion(index, "type", e.target.value)}
          >
            <option value="text">Free Answer</option>
            <option value="multiple">Multiple Choice</option>
            <option value="rating">Rating (1–5)</option>
          </select>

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
