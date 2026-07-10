import { Outlet, useNavigate } from "react-router-dom";
import "../../styles/AdminTheme.css";
import "../../styles/Layout.css";
export default function AdminLayout() {
  const navigate = useNavigate();

  return (
    <div className="layout-container">
      <aside className="sidebar">
        <h2 className="sidebar-title">Admin Dashboard</h2>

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