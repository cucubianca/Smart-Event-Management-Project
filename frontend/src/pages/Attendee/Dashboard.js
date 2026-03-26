import React from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/AttendeeTheme.css"; 

export default function AttendeeDashboard() {
  const navigate = useNavigate();

  return (
    <div className="attendee-page">
      <h1>Welcome, Attendee</h1>
    
      <div className="button-container">
        <button
          className="attendee-btn"
          onClick={() => navigate("/attendee/events")}
        >
          View All Events
        </button>

        <button
          className="attendee-btn"
          onClick={() => navigate("/attendee/my-events")}
        >
          My Registered Events
        </button>
        <button 
          className="attendee-btn"
          onClick={()=>navigate("/attendee/history")}
        >
          My Attendance History
        </button>

        <button
          className="attendee-btn"
          onClick={() => navigate("/attendee/attendance-info")}
        >
          Attendance Instructions
        </button>

      </div>
    </div>
  );
}
