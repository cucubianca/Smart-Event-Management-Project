import React from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/AdminTheme.css";

export default function AdminDashboard() {
  const navigate = useNavigate();

  return (
    <div className="admin-page">
      <h1>Welcome, Administrator</h1>

      <div className="admin-button-container">
        <button
          className="admin-btn"
          onClick={() => navigate("/admin/manage-users")}
        >
          Manage Users
        </button>

        <button
          className="admin-btn"
          onClick={() => navigate("/admin/manage-events")}
        >
          Manage Events
        </button>
      </div>
    </div>
  );
}
