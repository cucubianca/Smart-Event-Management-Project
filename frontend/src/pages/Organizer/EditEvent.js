import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { useNavigate, useParams } from "react-router-dom";
import "../../styles/OrganizerTheme.css";

export default function OrganizerEditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
  title: "",
  description: "",
  startDate: "",
  location: "",
  capacity: "",
  locationRadiusMeters: "",
  defaultQrDurationMinutes: "",
  registrationDeadline: ""
  });

  useEffect(() => {
    const loadEvent = async () => {
      const response = await api.get(`/event/${id}`);
      const data = response.data;

    // Fix datetime-local formatting
    const formattedDate = data.startDate
      ? data.startDate.substring(0, 16)
      : "";

      const formattedDeadline = data.registrationDeadline
      ? data.registrationDeadline.substring(0, 16)
      : "";

    setForm({
      title: data.title ?? "",
      description: data.description ?? "",
      startDate: formattedDate,
      location: data.location ?? "",
      capacity: data.capacity ?? "",
      locationRadiusMeters: data.locationRadiusMeters ?? "",   // ⭐ FIX
      defaultQrDurationMinutes: data.defaultQrDurationMinutes ?? "", // if needed
      registrationDeadline: formattedDeadline
    });

    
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
    startDate: new Date(form.startDate).toISOString(),
    location: form.location,
    capacity: Number(form.capacity),
    locationRadiusMeters: Number(form.locationRadiusMeters),
    defaultQrDurationMinutes: Number(form.defaultQrDurationMinutes) || 0,
    registrationDeadline: form.registrationDeadline
    ? new Date(form.registrationDeadline).toISOString()
    : null
  };

  await api.put(`/event/edit/${id}`, payload);

  alert("Event updated");
  navigate("/organizer/manage-events");
};


  return (
    <div className="organizer-page">
      <h1>Edit Event</h1>

      <form className="organizer-form" onSubmit={handleSubmit}>
        <input className="organizer-input"name="title" value={form.title} onChange={handleChange} />
        <input className="organizer-input"name="description" value={form.description} onChange={handleChange} />
        <input className="organizer-input"name="startDate" type="datetime-local" value={form.startDate} onChange={handleChange} />
        <input
          className="organizer-input"
          type="datetime-local"
          name="registrationDeadline"
          value={form.registrationDeadline}
          onChange={handleChange}
        />   
        <input
          type="text"
          name="location"
          value={form.location}
          onChange={handleChange}
          className="organizer-input"
          placeholder="Event Location (Latitude,Longitude)"
        />

        <button
          type="button"
          className="organizer-btn"
          onClick={() => {
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                const lat = pos.coords.latitude;
                const lon = pos.coords.longitude;
                setForm({ ...form, location: `${lat},${lon}` });
              },
              () => {
                alert("Could not access GPS. Please allow location permissions.");
              }
            );
          }}
        >
          Use My Current Location
        </button>
        
        <input
          type="number"
          name="locationRadiusMeters"
          value={form.locationRadiusMeters}
          onChange={handleChange}
          className="organizer-input"
          placeholder="Location Radius (meters)"
        />
        <input className="organizer-input"name="capacity" type="number" value={form.capacity} onChange={handleChange} />

        <button className="organizer-btn"type="submit">Save</button>
      </form>
    </div>
  );
}
