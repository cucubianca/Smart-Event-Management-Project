import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { useNavigate, useParams } from "react-router-dom";
import "../../styles/AdminTheme.css";

const toLocalDatetimeString = (isoString) => {
  if (!isoString) return "";
  const date = new Date(isoString.endsWith("Z") ? isoString : isoString + "Z");
  if (isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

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

export default function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);

  useEffect(() => {
    const loadEvent = async () => {
      const response = await api.get("/event/all");
      const event = response.data.find((e) => e.id === parseInt(id));
      if (event) {
        event.startDate = toLocalDatetimeString(event.startDate);
        if (event.registrationDeadline) {
          event.registrationDeadline = toLocalDatetimeString(event.registrationDeadline);
        }
      }
      setForm(event);
    };

    loadEvent();
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      title: form.title,
      description: form.description,
      startDate: form.startDate ? new Date(form.startDate).toISOString() : null,
      location: form.location,
      capacity: Number(form.capacity),
      locationRadiusMeters: Number(form.locationRadiusMeters) || 0,
      defaultQrDurationMinutes: Number(form.defaultQrDurationMinutes) || 0,
      registrationDeadline: form.registrationDeadline ? new Date(form.registrationDeadline).toISOString() : null
    };

    await api.put(`/event/admin-edit/${id}`, payload);
    alert("Event updated");
    navigate("/admin/manage-events");
  };

  if (!form) return <p>Loading...</p>;

  return (
  <div className="admin-page">
    <h2>Edit Event</h2>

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
          Save
        </button>
      </div>

    </form>
  </div>
);
}
