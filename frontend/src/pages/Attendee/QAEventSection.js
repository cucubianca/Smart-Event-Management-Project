import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../api/axios";

export default function QAEventSection() {
  const { eventId } = useParams();
  const [event, setEvent] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [newQuestion, setNewQuestion] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);

  const loadEvent = async () => {
    const res = await api.get(`/event/${eventId}`);
    setEvent(res.data);
  };

  const loadQuestions = async () => {
    const res = await api.get(`/qa/${eventId}/questions`);
    setQuestions(res.data);
  };

  useEffect(() => {
    loadEvent();
    loadQuestions();
  }, [eventId]);

  const submitQuestion = async () => {
    if (!newQuestion.trim()) return;

    try {
      await api.post(`/event/${eventId}/questions`, {
        questionText: newQuestion,
        isAnonymous: isAnonymous
      });
      setNewQuestion("");
      loadQuestions();
    } catch (err) {
      console.error(err);
      alert("Failed to submit question.");
    }
  };

  if (!event) return <p>Loading...</p>;

  return (
    <div className="attendee-page">
      <h1>{event.title}</h1>
      <p>{event.description}</p>
      <p>{new Date(event.startDate + "Z").toLocaleString()}</p>

      {/* Q&A section */}
      <hr />
      <h2>Q&A</h2>

<h3>
  Have something you’d like the speaker to cover? Submit your question here. 
  Questions will be reviewed and addressed during the live Q&A, or in the following session 
  for recurring events.
</h3>
      <div style={{ marginBottom: "10px" }}>
        <textarea className="attendee-input"
          value={newQuestion}
          onChange={(e) => setNewQuestion(e.target.value)}
          placeholder="Ask a question for the speaker..."
          rows={3}
          style={{ width: "100%" }}
        />
        <button className="organizer-btn" onClick={submitQuestion}>
          Submit Question
        </button>
        <label className="anonymous-toggle">
          <input
            type="checkbox"
            checked={isAnonymous}
            onChange={() => setIsAnonymous(!isAnonymous)}
          />
        <span className="label-text">Ask anonymously</span>
        <span className="checkmark">✔</span>
        </label>
      </div>

      {questions.length === 0 && <p>No questions yet. Be the first to ask!</p>}

      {questions.length > 0 && (
        <ul>
          {questions.map((q) => (
        <li key={q.id}>
          <strong>{q.isAnonymous ? "Anonymous attendee" : q.userName}</strong><br />
          <span>{q.questionText}</span><br />
          <small>{new Date(q.createdAt + "Z").toLocaleString()}</small>
        </li>

          ))}
        </ul>
      )}
    </div>
  );
}
