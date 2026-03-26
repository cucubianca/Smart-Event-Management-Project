import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { useNavigate } from "react-router-dom";
import "../../styles/AdminTheme.css";

export default function ManageEvents() {
  const [events, setEvents] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await api.get("/event/all");
        setEvents(response.data);
      } catch (err) {
        console.error("Error fetching events", err);
      }
    };

    fetchEvents();
  }, []);

  return (
    <div className="admin-page">
      <h1>Manage Events</h1>

      <table className="admin-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Organizer</th>
            <th>Date</th>
            <th>Location</th>
            <th>Capacity</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {events.map((ev) => (
            <tr key={ev.id}>
              <td>{ev.title}</td>
              <td>{ev.organizerName}</td>
              <td>{ev.startDate}</td>
              <td>{ev.location}</td>
              <td>{ev.capacity}</td>
              <td>
                <button className="admin-btn" onClick={() => navigate(`/admin/edit-event/${ev.id}`)}>
                  Edit
                </button>
                <button className="admin-btn"
                  onClick={async () => {
                    await api.delete(`/event/admin-delete/${ev.id}`);
                    window.location.reload();
                  }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
