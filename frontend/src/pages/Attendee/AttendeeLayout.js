import { Outlet, useNavigate } from "react-router-dom";
import "../../styles/AttendeeTheme.css";
import "../../styles/Layout.css";
export default function AttendeeLayout() {
  const navigate = useNavigate();

  return (
    <div className="layout-container">
      <aside className="sidebar">
        <h2 className="sidebar-title">Attendee Dashboard</h2>

        <button
          className="attendee-btn"
          onClick={() => navigate("/attendee/events")}
        >
          View All Events
        </button>

        <button
          className="attendee-btn"
          onClick={() => navigate("/attendee/my-events")}
        >
          My Registered Events
        </button>
        <button
          className="attendee-btn"
          onClick={() => navigate("/attendee/events-map")}
        >
          View Events Map
        </button>

        <button 
          className="attendee-btn"
          onClick={()=>navigate("/attendee/history")}
        >
          My Attendance History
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
