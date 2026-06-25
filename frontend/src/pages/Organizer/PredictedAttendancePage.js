import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../api/axios";
import "../../styles/OrganizerTheme.css";

export default function PredictedAttendancePage() {
  const { eventId } = useParams();

  const [loading, setLoading] = useState(true);
  const [expected, setExpected] = useState(null);
  const [capacity, setCapacity] = useState(null);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    api.get(`/prediction/${eventId}/predicted-attendance`)
      .then(res => {
        setExpected(res.data.expectedAttendance);
        setCapacity(res.data.capacity);
        setUsers(res.data.users);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [eventId]);

  if (loading) return <p>Loading prediction...</p>;

  return (
    <div className="organizer-page">
      <h1>Predicted Attendance</h1>

      <div className="organizer-stats-box">
        <p><strong>Expected Attendance:</strong> {expected}</p>
        <p><strong>Capacity:</strong> {capacity}</p>
      </div>

      <h2>Per‑User Likelihood</h2>

      {users.length === 0 && <p>No registered users.</p>}

      {users.length > 0 && (
        <table className="organizer-full-width-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Predicted Likelihood</th>
            </tr>
          </thead>

          <tbody>
            {users.map(u => (
              <tr key={u.userId}>
                <td>{u.fullName}</td>
                <td>{u.email}</td>
                <td>{u.probability}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
