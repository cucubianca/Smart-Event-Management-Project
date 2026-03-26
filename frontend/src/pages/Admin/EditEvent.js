import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { useNavigate, useParams } from "react-router-dom";
import "../../styles/AdminTheme.css";

export default function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);

  useEffect(() => {
    const loadEvent = async () => {
      const response = await api.get("/event/all");
      const event = response.data.find((e) => e.id === parseInt(id));
      setForm(event);
    };

    loadEvent();
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    await api.put(`/event/admin-edit/${id}`, form);
    alert("Event updated");
    navigate("/admin/manage-events");
  };

  if (!form) return <p>Loading...</p>;

  return (
    <div className="admin-page">
      <h1>Edit Event</h1>

      <form onSubmit={handleSubmit}>
        <input className="admin-input"name="title" value={form.title} onChange={handleChange} />
        <input className="admin-input"name="description" value={form.description} onChange={handleChange} />
        <input className="admin-input"name="startDate" type="datetime-local" value={form.startDate} onChange={handleChange} />
        <input className="admin-input"name="location" value={form.location} onChange={handleChange} />
        <input className="admin-input"name="capacity" type="number" value={form.capacity} onChange={handleChange} />

        <button className="admin-btn"type="submit">Save</button>
      </form>
    </div>
  );
}
