import { Outlet, useNavigate } from "react-router-dom";
import "../../styles/OrganizerTheme.css";
import "../../styles/Layout.css";
export default function OrganizerLayout() {
  const navigate = useNavigate();

  return (
    <div className="layout-container">
      <aside className="sidebar">
        <h2 className="sidebar-title">Organizer Dashboard</h2>

        <button className="organizer-btn" onClick={() => navigate("/organizer/create-event")}>Create Event</button>
        <button className="organizer-btn"onClick={() => navigate("/organizer/manage-events")}>Manage Events</button>
        <button
  className="organizer-btn"
  onClick={() => navigate("/organizer/events-map")}
>
  View Events Map
</button>
        <button
  className="logout-btn"
  onClick={() => {
    localStorage.removeItem("token");
    navigate("/");
  }}
>
  Log Out
</button>

      </aside>

      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
