import React, { useState } from "react";
import api from "../../api/axios";
import { useNavigate } from "react-router-dom";
import "../../styles/AdminTheme.css";

export default function CreateUser() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    studentId: "",
    organizationName: "",
    dateOfBirth: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post("/auth/create-user", form);
      alert("User created successfully");
      navigate("/admin/manage-users");
    } catch (err) {
      alert("Error creating user");
    }
  };

  return (
    <div className="admin-page">
      <h1>Create User</h1>

      <form onSubmit={handleSubmit}>
        <input className="admin-input"name="fullName" placeholder="Full Name" onChange={handleChange} required />
        <input className="admin-input"name="email" placeholder="Email" onChange={handleChange} required />
        <input className="admin-input"name="password" placeholder="Password" type="password" onChange={handleChange} required />
        <input className="admin-input"name="studentId" placeholder="Student ID (optional)" onChange={handleChange} />
        <input className="admin-input"name="organizationName" placeholder="Organization (optional)" onChange={handleChange} />
        <input className="admin-input"name="dateOfBirth" type="date" onChange={handleChange} required />

        <button className="admin-btn" type="submit">Create User</button>
      </form>
    </div>
  );
}
