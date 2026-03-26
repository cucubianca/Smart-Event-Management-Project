import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import "../../styles/AttendeeTheme.css"; 

export default function EventList() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    api.get("/event/public").then((res) => setEvents(res.data));
  }, []);

  const register = async (id) => {
    try {
      await api.post(`/event/register/${id}`);
      alert("Registered successfully!");
    } catch (err) {
      alert("Already registered or error occurred.");
    }
  };

  return (
    <div className="attendee-page">
      <h1>All Events</h1>

      {events.map((ev) => (
        <div key={ev.id} className="attendee-card">
          <h3>{ev.title}</h3>
          <p>{ev.description}</p>
          <p>Date: {ev.startDate}</p>
          <p>Location: {ev.location}</p>

          <button className="register-btn" onClick={() => register(ev.id)}>Register</button>
        </div>
      ))}
    </div>
  );
}
