import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { useParams } from "react-router-dom";
import "../../styles/OrganizerTheme.css";

export default function AttendanceDashboard() {
  const { eventId } = useParams();
  const [records, setRecords] = useState([]);
  const [event, setEvent] = useState(null);
  const [showExportOptions, setShowExportOptions] = useState(false);

  const exportPDF = async () => {
  const res = await api.get(`/attendance/${eventId}/attendance/export-pdf`, {
    responseType: "blob"
  });

  const url = window.URL.createObjectURL(new Blob([res.data]));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `attendance_${eventId}.pdf`);
  document.body.appendChild(link);
  link.click();
};

const exportExcel = async () => {
  const res = await api.get(`/attendance/${eventId}/attendance/export-excel`, {
    responseType: "blob"
  });

  const url = window.URL.createObjectURL(new Blob([res.data]));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `attendance_${eventId}.xlsx`);
  document.body.appendChild(link);
  link.click();
};

  // 1. Load existing attendance once
useEffect(() => {
  api.get(`/attendance/${eventId}/attendance`)
    .then(res => setRecords(res.data))
    .catch(err => console.log(err));
}, [eventId]);

useEffect(() => {
const token = localStorage.getItem("token");

console.log("Token:", token); // keep this for debugging


// Build the REAL URL with the token
const url = `${process.env.REACT_APP_API_URL}/api/event/${eventId}/attendance-stream?access_token=${token}`;


// Create the EventSource using the correct URL
const eventSource = new EventSource(url);

eventSource.onmessage = (event) => {
  console.log("SSE raw data:", event.data);

  const raw = JSON.parse(event.data);

  if (!Array.isArray(raw) || raw.length === 0) return;

  // Convert PascalCase → camelCase
  const newRecords = raw.map(r => ({
    id: r.Id,
    scanTimestamp: r.ScanTimestamp,
    latitude: r.Latitude,
    longitude: r.Longitude,
    isValidLocation: r.IsValidLocation,
    userName: r.UserName,
    userEmail: r.UserEmail
  }));

  setRecords(prev => {
    const ids = new Set(prev.map(r => r.id));
    const merged = [...prev];

    newRecords.forEach(r => {
      if (!ids.has(r.id)) merged.push(r);
    });

    return merged.sort(
      (a, b) => new Date(b.scanTimestamp) - new Date(a.scanTimestamp)
    );
  });
};

  eventSource.onerror = () => {
    console.log("SSE connection lost");
  };

  return () => eventSource.close();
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
            <p><strong>Date:</strong> {new Date(event.startDate+ "Z").toLocaleString()}</p>
            <p><strong>Description:</strong> {event.description}</p>
            <p>
            <strong>Validated Attendances:</strong> {validatedCount}
            </p>
        </div>
        )}

      <p><strong>Event ID: </strong>{eventId}</p>

      {records.length === 0 && <p>No attendance records yet.</p>}

        <div style={{ marginBottom: "20px" }}>
        <button
          className="organizer-btn"
          onClick={() => setShowExportOptions(prev => !prev)}
        >
          Export Attendance
        </button>

        {showExportOptions && (
          <div className="export-menu">
            <button
              className="organizer-btn"
              onClick={exportPDF}
            >
              Export as PDF
            </button>

            <button
              className="organizer-btn"
              onClick={exportExcel}
            >
              Export as Excel
            </button>
          </div>
        )}
      </div>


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
                <td>{new Date(r.scanTimestamp + "Z").toLocaleString()}</td>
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
