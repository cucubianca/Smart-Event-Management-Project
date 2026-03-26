import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import "../../styles/AttendeeTheme.css"; 

export default function MyEvents() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    api.get("/event/my-registrations").then((res) => setEvents(res.data));
  }, []);

  return (
    <div className="attendee-page">
      <h1>My Registered Events</h1>

      {events.map((ev) => (
        <div key={ev.id} className="attendee-card">
          <h3>{ev.title}</h3>
          <p>{ev.description}</p>
          <p>Date: {ev.startDate}</p>
          <p>Location: {ev.location}</p>
        </div>
      ))}
    </div>
  );
}
