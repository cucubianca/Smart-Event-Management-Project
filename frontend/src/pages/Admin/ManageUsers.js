import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { useNavigate } from "react-router-dom";
import "../../styles/AdminTheme.css";

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await api.get("/auth/users");
        setUsers(response.data);
      } catch (err) {
        console.error("Error fetching users", err);
      }
    };

    fetchUsers();
  }, []);

  return (
    <div className="admin-page">
      <h1>Manage Users</h1>
    <div className="admin-button-container">
          <button
            className="admin-btn"
            onClick={() => navigate("/admin/create-user")}
          >
            Register New User
          </button>
        </div>

      <table className="admin-table">
        <thead>
          <tr>
            <th>Full Name</th>
            <th>Email</th>
            <th>Student ID</th>
            <th>Organization</th>
          </tr>
        </thead>

        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.fullName}</td>
              <td>{u.email}</td>
              <td>{u.studentId || "-"}</td>
              <td>{u.organizationName || "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
