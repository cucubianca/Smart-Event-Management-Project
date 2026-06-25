import React, { useState } from "react";
import api from "../../api/axios";
import { useNavigate } from "react-router-dom";
import "../../styles/OrganizerTheme.css";
import { useEffect } from "react";

// Convert address → coordinates using Nominatim
async function geocodeAddress(address) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.length === 0) return null;
  return {
    lat: parseFloat(data[0].lat),
    lon: parseFloat(data[0].lon)
  };
}

export default function CreateEvent() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    startDate: "",
    location: "",
    capacity: "",
    locationRadiusMeters: "",
    registrationDeadline: "" 
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post("/event", {
        ...form,
        capacity: Number(form.capacity),
        locationRadiusMeters: Number(form.locationRadiusMeters),
        registrationDeadline: form.registrationDeadline
          ? new Date(form.registrationDeadline).toISOString()
          : null
      });
      alert("Event created successfully");
      navigate("/organizer/manage-events");
    } catch (err) {
      alert("Error creating event");
    }
  };

  useEffect(() => {
  if (!form.location) return;

  const [lat, lon] = form.location.split(",").map(Number);

  if (window.initMap) {
    window.initMap([
      { lat, lng: lon, color: "green", name: "Event Location", city: "", status: "", alerts: 0, tasks: 0, equipment: "" }
    ]);
  }
}, [form.location]);

 return (
  <div className="organizer-page">
    <h2>Create New Event</h2>

    <form onSubmit={handleSubmit} className="organizer-form-grid">

      <label className="full-width">
        Event Title
        <input
          className="organizer-input"
          type="text"
          name="title"
          placeholder="Event Title"
          value={form.title}
          onChange={handleChange}
          required
        />
      </label>

      <label className="full-width">
        Description
        <textarea
          className="organizer-input"
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
          rows={3}
        />
      </label>

      <label>
        Event Date & Time
        <input
          className="organizer-input"
          type="datetime-local"
          name="startDate"
          value={form.startDate}
          onChange={handleChange}
          required
        />
      </label>

      <label>
        Registration Deadline
        <input
          className="organizer-input"
          type="datetime-local"
          name="registrationDeadline"
          value={form.registrationDeadline}
          onChange={handleChange}
        />
      </label>

      <label className="full-width">
        Search Address
        <input
          type="text"
          className="organizer-input"
          placeholder="Street, number, city, country"
          onBlur={async (e) => {
            const result = await geocodeAddress(e.target.value);
            if (!result) {
              alert("Address not found");
              return;
            }
            const loc = `${result.lat},${result.lon}`;
            setForm((prev) => ({ ...prev, location: loc }));
            if (window.initMap) {
              window.initMap([{
                lat: result.lat, lng: result.lon,
                color: "green", name: "Event Location",
                city: "", status: "", alerts: 0, tasks: 0, equipment: ""
              }]);
            }
          }}
        />
      </label>

      <label>
        Coordinates (Lat, Lon)
        <input
          type="text"
          name="location"
          placeholder="e.g. 44.4396,26.0963"
          value={form.location}
          onChange={handleChange}
          className="organizer-input"
        />
      </label>

      <label>
        Or Use GPS
        <button
          type="button"
          className="organizer-btn"
          style={{ marginTop: "4px" }}
          onClick={() => {
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                setForm({
                  ...form,
                  location: `${pos.coords.latitude},${pos.coords.longitude}`
                });
              },
              () => alert("Could not access GPS. Please allow location permissions.")
            );
          }}
        >
          Use My Current Location
        </button>
      </label>


      <label>
        Location Radius (meters)
        <input
          type="number"
          name="locationRadiusMeters"
          value={form.locationRadiusMeters}
          onChange={handleChange}
          className="organizer-input"
          placeholder="e.g. 100"
        />
      </label>

      <label>
        Venue Capacity
        <input
          className="organizer-input"
          type="number"
          name="capacity"
          placeholder="e.g. 200"
          value={form.capacity}
          onChange={handleChange}
        />
      </label>

      <div className="full-width" style={{ display: "flex", justifyContent: "center", marginTop: "10px" }}>
        <button className="organizer-btn" type="submit">
          Create Event
        </button>
      </div>

    </form>
  </div>
);}
