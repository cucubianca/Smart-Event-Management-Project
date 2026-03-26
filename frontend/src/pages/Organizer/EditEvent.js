import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { useNavigate, useParams } from "react-router-dom";
import "../../styles/OrganizerTheme.css";

export default function OrganizerEditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);

  useEffect(() => {
    const loadEvent = async () => {
      const response = await api.get(`/event/${id}`);
      setForm(response.data);
    };

    loadEvent();
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    await api.put(`/event/edit/${id}`, form);
    alert("Event updated");
    navigate("/organizer/manage-events");
  };

  if (!form) return <p>Loading...</p>;

  return (
    <div className="organizer-page">
      <h1>Edit Event</h1>

      <form onSubmit={handleSubmit}>
        <input className="organizer-input"name="title" value={form.title} onChange={handleChange} />
        <input className="organizer-input"name="description" value={form.description} onChange={handleChange} />
        <input className="organizer-input"name="startDate" type="datetime-local" value={form.startDate} onChange={handleChange} />
        <input className="organizer-input"name="location" value={form.location} onChange={handleChange} />
        <input className="organizer-input"name="capacity" type="number" value={form.capacity} onChange={handleChange} />

        <button className="organizer-btn"type="submit">Save</button>
      </form>
    </div>
  );
}
