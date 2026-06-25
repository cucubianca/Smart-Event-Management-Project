import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { useParams } from "react-router-dom";
import "../../styles/OrganizerTheme.css";

export default function EventRegistrationsPage() {
  const { eventId } = useParams();
  const [users, setUsers] = useState([]);
  

  useEffect(() => {
    api.get(`/registration/${eventId}/registrations/list`)
      .then(res => setUsers(res.data))
      .catch(err => console.log(err));

  }, [eventId]);

useEffect(() => {
  const token = localStorage.getItem("token");
  const url = `${process.env.REACT_APP_API_URL}/api/registration/${eventId}/registrations/stream?access_token=${token}`;

  const eventSource = new EventSource(url);

  eventSource.onmessage = (event) => {
    const raw = JSON.parse(event.data);
    if (!Array.isArray(raw) || raw.length === 0) return;

    const newUsers = raw.map(r => ({
      id: r.Id,
      fullName: r.FullName,
      email: r.Email
    }));

    setUsers(prev => {
      const ids = new Set(prev.map(u => u.id));
      const merged = [...prev];

      newUsers.forEach(u => {
        if (!ids.has(u.id)) merged.push(u);
      });

      return merged;
    });
  };

  return () => eventSource.close();
}, [eventId]);

  return (
    <div className="organizer-page">
      <h1>Registered Users</h1>

      {users.length === 0 && <p>No registrations yet.</p>}

      {users.length > 0 && (
        <table className="organizer-full-width-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
            </tr>
          </thead>

          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td>{u.fullName}</td>
                <td>{u.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
