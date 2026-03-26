import React, { useState } from "react";
import api from "../../api/axios";
import "../../styles/AttendeeTheme.css"; 

export default function AttendanceInfo() {
  const [token, setToken] = useState("");
  const [coords, setCoords] = useState(null);

  const getLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        });
      },
      () => alert("Location permission denied")
    );
  };

  const submitAttendance = async () => {
    if (!coords) return alert("Get location first");

    try {
      await api.post("/event/validate-attendance", {
        token,
        latitude: coords.lat,
        longitude: coords.lon,
      });

      alert("Attendance validated!");
    } catch (err) {
  console.log(err.response);
  alert(err.response?.data || "Validation failed");
}
  };

  return (
    <div className="attendee-page attendance-validation-page">
      <h1>Attendance Validation</h1>

      <p className="attendee-text">Enter the QR token manually (for now):</p>

      <input
        className="attendee-input"
        type="text"
        placeholder="QR Token"
        value={token}
        onChange={(e) => setToken(e.target.value)}
      />

      <button className="attendee-btn" onClick={getLocation}>Get My Location</button>

      {coords && (
        <p className="attendee-text">
          Latitude: {coords.lat}, Longitude: {coords.lon}
        </p>
      )}

      <button className="attendee-btn" onClick={submitAttendance}>Submit Attendance</button>
    </div>
  );
}
