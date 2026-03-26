import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { useNavigate } from "react-router-dom";
import "../../styles/OrganizerTheme.css";

export default function ManageEvents() {
  const [events, setEvents] = useState([]);
  const navigate = useNavigate();
  
  const loadEvents = async () => {
    const response = await api.get("/event/my-events");
    setEvents(response.data);
  };

  const deleteEvent = async (id) => {
    if (!window.confirm("Delete this event?")) return;

    await api.delete(`/event/${id}`);
    loadEvents();
  };

  useEffect(() => {
    loadEvents();
  }, []);

  return (
    <div className="organizer-page">
      <h2>My Events</h2>

      {events.length === 0 && <p>No events created yet.</p>}

      <ul className="event-list">
        {events.map((ev) => (
          <li key={ev.id} className="organizer-card">
            <h3>{ev.title}</h3>
            <p>{ev.description}</p>
            <p><strong>Date:</strong> {new Date(ev.startDate).toLocaleString()}</p>
            <p><strong>Location:</strong> {ev.location}</p>
            <p><strong>Capacity:</strong> {ev.capacity}</p>

            <button className="organizer-btn"onClick={() => navigate(`/organizer/edit-event/${ev.id}`)}>
              Edit
            </button>
            <button className="organizer-btn"onClick={() => deleteEvent(ev.id)}>Delete</button>
            <button className="organizer-btn"onClick={() => navigate(`/organizer/generate-qr/${ev.id}`)}>
              Generate QR
            </button>
            <button className="organizer-btn"
              onClick={() => navigate(`/organizer/event/${ev.id}/attendance`)}
              style={{ marginLeft: "10px" }}
            >
              View Attendance
            </button>

          </li>
        ))}
      </ul>
    </div>
  );
}
