import React from "react";
import Login from "../Login/Login";
import "./Home.css";

export default function Home() {
  return (
    <div className="home-container">
      <div className="home-left">
        <h1 className="app-title">Smart Event Management Platform</h1>
        <p className="app-description">
          A web‑based platform designed to simplify attendance management for universities and event organizers.
        </p>
      </div>

      <div className="home-right">
        <Login />
      </div>
    </div>
  );
}
