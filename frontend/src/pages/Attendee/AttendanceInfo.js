import React, { useState } from "react";
import api from "../../api/axios";
import "../../styles/AttendeeTheme.css"; 
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { useSearchParams } from "react-router-dom";

export default function AttendanceInfo() {
  
  const [coords, setCoords] = useState(null);
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const initialToken = searchParams.get("token") || "";
  const [token, setToken] = useState(initialToken);

  const getLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        });
      },
      (err) => {
        console.error(err);
        alert("Location permission denied.");
      },
      { enableHighAccuracy: true }
    );
  };

  const submitAttendance = async () => {
    if (!coords) return alert("Get location first");

    try {
    const res = await api.post("/attendance/validate-attendance", {
      token,
      latitude: coords.lat,
      longitude: coords.lon,
    });

    if (res.data?.success === false) {
      alert(res.data.message);
    } else {
      alert("Attendance validated!");
    }
  } catch (err) {
    console.log(err.response);
    alert(err.response?.data || "Validation failed");
  }
  };

  return (
    <div className="attendee-page attendance-validation-page">
      <h1>Attendance Validation</h1>
      <h3>You may also use the mobile app to validate your attendance.</h3>
      <button
        className="attendee-btn"
        onClick={() => navigate(`/attendee/scan/${id}`)}
      >
        Scan QR Code
      </button>

      {!initialToken && (
        <>
          <p className="attendee-text">Enter the QR token manually:</p>
          <input
            className="attendee-input"
            type="text"
            placeholder="QR Token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
          /> 
        </>
      )}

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
