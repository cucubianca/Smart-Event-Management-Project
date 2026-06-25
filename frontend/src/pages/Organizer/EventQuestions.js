
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../api/axios";
import "../../styles/OrganizerTheme.css";

export default function EventQuestions() {
  const { eventId } = useParams();
  const [event, setEvent] = useState(null);
  const [questions, setQuestions] = useState([]);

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

  if (!event) return <p>Loading...</p>;

  return (
    <div className="organizer-page">
      <h1>Q&A for: {event.title}</h1>

      {questions.length === 0 && <p>No questions yet.</p>}

      {questions.length > 0 && (
        <table className="organizer-full-width-table">
          <thead>
            <tr>
              <th>Attendee</th>
              <th>Email</th>
              <th>Question</th>
              <th>Asked At</th>
            </tr>
          </thead>
          <tbody>
            {questions.map((q) => (
              <tr key={q.id}>
                <td>{q.userName}</td>
                <td>{q.userEmail}</td>
                <td>{q.questionText}</td>
                <td>{new Date(q.createdAt + "Z").toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
