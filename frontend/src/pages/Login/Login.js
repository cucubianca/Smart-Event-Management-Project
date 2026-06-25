import React, { useState } from "react";
import api from "../../api/axios";
import { useNavigate } from "react-router-dom";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await api.post(
      "/auth/login",
      { email, password });
      navigate("/organizer/dashboard");
    

      const { token, role } = response.data;

      //console.log("Login response:", response.data);

      // save token + role
      localStorage.setItem("token", token);
      localStorage.setItem("role", role);

      // redirect to specific dashboard based on role
      if (role === "Attendee") navigate("/attendee/dashboard");
      else if (role === "EventOrganizer") navigate("/organizer/dashboard");
      else if (role === "Administrator") navigate("/admin/dashboard");
      else navigate("/");
    } catch (err) {
      setError("Invalid email or password");
    }
  };

  return (
    <div className="login-card">
      <h2>Login</h2>

      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && <p className="error">{error}</p>}

        <button type="submit">Login</button>
      </form>
    </div>
  );
}
