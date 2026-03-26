import React, { useState } from "react";
import api from "../../api/axios";
import { useNavigate } from "react-router-dom";
import "../../styles/OrganizerTheme.css";

export default function CreateEvent() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    startDate: "",
    location: "",
    capacity: 0,
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post("/event", form);
      alert("Event created successfully");
      navigate("/organizer/manage-events");
    } catch (err) {
      alert("Error creating event");
    }
  };

  return (
    <div className="organizer-page">
      <h2>Create New Event</h2>

      <form onSubmit={handleSubmit} className="organizer-form">
        <input className="organizer-input"
          type="text"
          name="title"
          placeholder="Event Title"
          value={form.title}
          onChange={handleChange}
          required
        />

        <textarea className="organizer-input"
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
        />

        <input className="organizer-input"
          type="datetime-local"
          name="startDate"
          value={form.startDate}
          onChange={handleChange}
          required
        />

        <input className="organizer-input"
          type="text"
          name="location"
          placeholder="Location"
          value={form.location}
          onChange={handleChange}
        />

        <input className="organizer-input"
          type="number"
          name="capacity"
          placeholder="Capacity"
          value={form.capacity}
          onChange={handleChange}
        />

        <button className="organizer-btn" type="submit">Create Event</button>
      </form>
    </div>
  );
}
