import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import "../../styles/AttendeeTheme.css"; 

export default function AttendanceHistory() {
  const [records, setRecords] = useState([]);

  useEffect(() => {
    api.get("/attendance/my-attendance")
      .then(res => setRecords(res.data))
      .catch(err => console.log(err));
  }, []);

  return (
    <div className="attendee-page attendee-history-page">
      <h1>My Attendance History</h1>

      {records.length === 0 && <p>You have no attendance records yet.</p>}

      {records.length > 0 && (
        <table className="attendee-table full-width-table">
          <thead>
            <tr>
              <th>Event</th>
              <th>Date</th>
              <th>Check‑In Time</th>
              <th>Valid</th>
            </tr>
          </thead>

          <tbody>
            {records.map(r => (
              <tr key={r.id}>
                <td>{r.eventTitle}</td>
                <td>{new Date(r.eventDate).toLocaleString()}</td>
                <td>{new Date(r.scanTimestamp + "Z").toLocaleString()}</td>
                <td>{r.isValidLocation ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
