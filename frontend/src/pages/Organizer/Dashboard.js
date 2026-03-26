import React from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/OrganizerTheme.css";

export default function OrganizerDashboard() {
  const navigate = useNavigate();

  return (
    <div className="organizer-page">
      <h1>Welcome, Event Organizer</h1>

      <div className="organizer-button-container">
        <button
          className="organizer-btn"
          onClick={() => navigate("/organizer/create-event")}
        >
          Create New Event
        </button>

        <button
          className="organizer-btn"
          onClick={() => navigate("/organizer/manage-events")}
        >
          Manage My Events
        </button>
      </div>
    </div>
  );
}
