import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { useParams } from "react-router-dom";
import "../../styles/OrganizerTheme.css";

export default function AttendanceDashboard() {
  const { eventId } = useParams();
  const [records, setRecords] = useState([]);
  const [event, setEvent] = useState(null);

  useEffect(() => {
    api.get(`/event/${eventId}/attendance`)
      .then(res => setRecords(res.data))
      .catch(err => console.log(err));
  }, [eventId]);

  useEffect(() => {
  api.get(`/event/${eventId}`)
    .then(res => setEvent(res.data))
    .catch(err => console.log(err));
}, [eventId]);

  const validatedCount = records.filter(r => r.isValidLocation).length;
  return (
    <div className="organizer-page">
      <h1>Attendance Dashboard for: {event?.title}</h1>

      {event && (
        <div>
            <p><strong>Date:</strong> {new Date(event.startDate).toLocaleString()}</p>
            <p><strong>Description:</strong> {event.description}</p>
            <p>
            <strong>Validated Attendances:</strong> {validatedCount}
            </p>
        </div>
        )}

      <h3>Event ID: {eventId}</h3>

      {records.length === 0 && <p>No attendance records yet.</p>}

      {records.length > 0 && (
        <table className="organizer-full-width-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Timestamp</th>
              <th>Valid Location</th>
              <th>Latitude</th>
              <th>Longitude</th>
            </tr>
          </thead>

          <tbody>
            {records.map(r => (
              <tr key={r.id}>
                <td>{r.userName}</td>
                <td>{r.userEmail}</td>
                <td>{new Date(r.scanTimestamp).toLocaleString()}</td>
                <td style={{ color: r.isValidLocation ? "green" : "red" }}>
                  {r.isValidLocation ? "Yes" : "No"}
                </td>
                <td>{r.latitude}</td>
                <td>{r.longitude}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
