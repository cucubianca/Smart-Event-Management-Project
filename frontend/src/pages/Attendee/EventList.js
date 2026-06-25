import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import "../../styles/AttendeeTheme.css"; 

export default function EventList() {
  const [events, setEvents] = useState([]);
  const [sortOption, setSortOption] = useState("upcoming");
  const [search, setSearch] = useState("");
  const filteredEvents = events.filter(ev => {
    const text = search.toLowerCase();
    return (
      ev.title.toLowerCase().includes(text) ||
      ev.description.toLowerCase().includes(text) ||
      ev.location.toLowerCase().includes(text)
    );
  });
 

  const sortEvents = (events, option) => {
    const now = new Date();

    switch (option) {
      case "chronological":
        return [...events].sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

      case "upcoming": {
        const upcoming = events.filter(e => new Date(e.startDate) >= now);
        const past = events.filter(e => new Date(e.startDate) < now);

        upcoming.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
        past.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

        return [...upcoming, ...past];
      }

      case "pastFirst": {
        const upcoming = events.filter(e => new Date(e.startDate) >= now);
        const past = events.filter(e => new Date(e.startDate) < now);

        past.sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
        upcoming.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

        return [...past, ...upcoming];
      }

      case "az":
        return [...events].sort((a, b) => a.title.localeCompare(b.title));

      case "za":
        return [...events].sort((a, b) => b.title.localeCompare(a.title));

      default:
        return events;
    }
  };

   const sortedEvents = sortEvents(filteredEvents, sortOption);

  useEffect(() => {
    api.get("/event/public").then((res) => setEvents(res.data));
  }, []);

  const register = async (id) => {
    try {
      await api.post(`/registration/register/${id}`);
      alert("Registered successfully!");
    } catch (err) {
      alert("Already registered or error occurred.");
    }
  };

  return (
    <div className="attendee-page">
      <h1>All Events</h1>

      <select
        className="organizer-input"
        value={sortOption}
        onChange={(e) => setSortOption(e.target.value)}
      >
        <option value="upcoming">Upcoming First</option>
        <option value="chronological">Chronological (Oldest → Newest)</option>
        <option value="pastFirst">Past Events First</option>
        <option value="az">Alphabetical A → Z</option>
        <option value="za">Alphabetical Z → A</option>
      </select>
      <input
        type="text"
        className="organizer-input"
        placeholder="Search events..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ marginBottom: "15px" }}
      />

      {sortedEvents.map((ev) => {
        const isClosed =
          ev.registrationDeadline &&
          new Date() > new Date(ev.registrationDeadline);

        return (
          <div key={ev.id} className="attendee-card">
            <h3>{ev.title}</h3>
            <p>{ev.description}</p>
            <p>Date: {new Date(ev.startDate+"Z").toLocaleString()}</p>
            <p>Location: {ev.location}</p>

            {ev.registrationDeadline && (
              <p>
                <strong>Registration closes:</strong>{" "}
                {new Date(ev.registrationDeadline+"Z").toLocaleString()}
              </p>
            )}

            {ev.itineraryPdfPath && (
              <a
                href={`${process.env.REACT_APP_API_URL}${ev.itineraryPdfPath}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <button className="organizer-btn">View Itinerary</button>
              </a>
            )}

            <button
              className="register-btn"
              disabled={isClosed}
              onClick={() => !isClosed && register(ev.id)}
            >
              {isClosed ? "Registration Closed" : "Register"}
            </button>
          </div>
        );
      })}
    </div>
  );
}
