import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { useNavigate } from "react-router-dom";
import "../../styles/OrganizerTheme.css";
import { toast } from "react-toastify";

const parseDate = (d) => {
  if (!d) return null;
  return new Date(d.endsWith("Z") ? d : d + "Z");
};

export default function ManageEvents() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");   
  const navigate = useNavigate();
  const [sortOption, setSortOption] = useState("upcoming");
  
  // Track which event's menus are open
  const [openMenu, setOpenMenu] = useState(null);       // three-dot menu (edit/delete/duplicate)
  const [openViewMenu, setOpenViewMenu] = useState(null); // "View" dropdown
  const [openFeedbackMenu, setOpenFeedbackMenu] = useState(null); // "Feedback Form" dropdown

  const loadEvents = async () => {
    const response = await api.get("/event/my-events");
    setEvents(response.data);
  };

  const deleteEvent = async (id) => {
    if (!window.confirm("Delete this event?")) return;

    await api.delete(`/event/${id}`);
    loadEvents();
  };

  const uploadItinerary = async (eventId, file) => {
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      await api.post(
        `/event/${eventId}/upload-itinerary`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      alert("Itinerary uploaded successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to upload itinerary.");
    }
  };

  const handleDuplicate = async (eventId) => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/api/event/${eventId}/duplicate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });

      if (!response.ok) {
        throw new Error("Failed to duplicate event");
      }

      const data = await response.json();
      const newId = data.newEventId;

      toast.success("Event duplicated. You can now edit it.");

      navigate(`/organizer/edit-event/${newId}`);
    } catch (error) {
      toast.error("Could not duplicate event.");
    }
  };

  const deleteFeedbackForm = async (eventId) => {
    if (!window.confirm("Are you sure you want to delete the feedback form?")) return;

    try {
      await api.delete(`/feedback/${eventId}/feedback`);
      alert("Feedback form deleted.");
    } catch (err) {
      alert(err.response?.data || "Failed to delete feedback form.");
    }
  };

  const sortEvents = (events, option) => {
    const now = new Date();

    switch (option) {
      case "chronological":
        return [...events].sort((a, b) => parseDate(a.startDate) - parseDate(b.startDate));

      case "upcoming": {
        const upcoming = events.filter(e => parseDate(e.startDate) >= now);
        const past = events.filter(e => parseDate(e.startDate) < now);

        upcoming.sort((a, b) => parseDate(a.startDate) - parseDate(b.startDate));
        past.sort((a, b) => parseDate(a.startDate) - parseDate(b.startDate));

        return [...upcoming, ...past];
      }

      case "pastFirst": {
        const upcoming = events.filter(e => parseDate(e.startDate) >= now);
        const past = events.filter(e => parseDate(e.startDate) < now);

        past.sort((a, b) => parseDate(b.startDate) - parseDate(a.startDate));
        upcoming.sort((a, b) => parseDate(a.startDate) - parseDate(b.startDate));

        return [...past, ...upcoming];
      }

      case "az":
        return [...events].sort((a, b) => a.title.localeCompare(b.title));

      case "za":
        return [...events].sort((a, b) => b.title.localeCompare(a.title));

      case "capacityAsc":
        return [...events].sort((a, b) => a.capacity - b.capacity);

      case "capacityDesc":
        return [...events].sort((a, b) => b.capacity - a.capacity);

      default:
        return events;
    }
  };


  const filteredEvents = events.filter(ev => {
    const text = search.toLowerCase();
    return (
      ev.title.toLowerCase().includes(text) ||
      ev.description.toLowerCase().includes(text) ||
      ev.location.toLowerCase().includes(text)
    );
  });

  const sortedEvents = sortEvents(filteredEvents, sortOption);

  useEffect(() => {
    loadEvents();
  }, []);

  // Close any open dropdown when clicking outside
  useEffect(() => {
    const closeAll = () => {
      setOpenMenu(null);
      setOpenViewMenu(null);
      setOpenFeedbackMenu(null);
    };
    document.addEventListener("click", closeAll);
    return () => document.removeEventListener("click", closeAll);
  }, []);

  return (
    <div className="organizer-page">
      <h2>My Events</h2>

      {events.length === 0 && <p>No events created yet.</p>}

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
        <option value="capacityAsc">Capacity (Small → Large)</option>
        <option value="capacityDesc">Capacity (Large → Small)</option>
      </select>

      <input
        type="text"
        className="organizer-input"
        placeholder="Search events..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ marginBottom: "15px"}} 
      />
      <ul className="event-list">
        {sortedEvents.map((ev) => (
            <li key={ev.id} className="organizer-card" style={{
              position: "relative",
              zIndex: (openMenu === ev.id || openViewMenu === ev.id || openFeedbackMenu === ev.id) ? 100 : 1
            }}>
                      
            <div style={{ position: "absolute", top: "10px", right: "10px" }}>
              <button
                className="organizer-btn organizer-btn-icon"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenMenu(openMenu === ev.id ? null : ev.id);
                  setOpenViewMenu(null);
                  setOpenFeedbackMenu(null);
                }}
              >
                ⋮
              </button>

              {openMenu === ev.id && (
                <div className="dropdown-menu" onClick={(e) => e.stopPropagation()}>
                  <button
                    className="dropdown-item"
                    onClick={() => navigate(`/organizer/edit-event/${ev.id}`)}
                  >
                    Edit
                  </button>
                  <button
                    className="dropdown-item"
                    onClick={() => handleDuplicate(ev.id)}
                  >
                    Duplicate
                  </button>
                  <button
                    className="dropdown-item"
                    onClick={() => deleteEvent(ev.id)}
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
            <h3>{ev.title}</h3>
            <p>{ev.description}</p>
            <p><strong>Date:</strong> {" "} {parseDate(ev.startDate).toLocaleString("en-GB", {
                  timeZone: "Europe/Bucharest",
                  hour12: false
                })}</p>

            {ev.registrationDeadline && (
              <p>
                <strong>Registration closes:</strong>{" "} {parseDate(ev.registrationDeadline).toLocaleString("en-GB", {
                  timeZone: "Europe/Bucharest",
                  hour12: false
                })}
              </p>
            )}

            <p><strong>Location:</strong> {ev.location}</p>
            <p><strong>Capacity:</strong> {ev.capacity}</p>

          <div className="organizer-card-buttons">

            <input
              type="file"
              accept="application/pdf"
              style={{ display: "none" }}
              id={`upload-${ev.id}`}
              onChange={(e) => uploadItinerary(ev.id, e.target.files[0])}
            />

            <label htmlFor={`upload-${ev.id}`} className="organizer-btn" style={{ cursor: "pointer" }}>
              Upload Itinerary
            </label>

            <button className="organizer-btn" onClick={() => navigate(`/organizer/generate-qr/${ev.id}`)}>
              Generate QR
            </button>
                        
              <div style={{ position: "relative", display: "inline-block" }}>
                <button
                  className="organizer-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenViewMenu(openViewMenu === ev.id ? null : ev.id);
                    setOpenMenu(null);
                    setOpenFeedbackMenu(null);
                  }}
                >
                  View
                </button>
                {openViewMenu === ev.id && (
                  <div className="dropdown-menu" onClick={(e) => e.stopPropagation()}>
                    <button
                      className="dropdown-item"
                      onClick={() => navigate(`/organizer/event/${ev.id}/registrations`)}
                    >
                      View Registrations
                    </button>

                    {parseDate(ev.startDate) > new Date() && (
                      <button
                        className="dropdown-item"
                        onClick={() => navigate(`/organizer/event/${ev.id}/prediction`)}
                      >
                        View Predicted Attendance
                      </button>
                    )}

                    <button
                      className="dropdown-item"
                      onClick={() => navigate(`/organizer/event/${ev.id}/attendance`)}
                    >
                      View Attendance
                    </button>

                    <button
                      className="dropdown-item"
                      onClick={() => navigate(`/organizer/event/${ev.id}/questions`)}
                    >
                      View Q&A
                    </button>

                    <button
                      className="dropdown-item"
                      onClick={() => navigate(`/organizer/event/${ev.id}/feedback-results`)}
                    >
                      View Feedback
                    </button>
                  </div>
                )}
              </div>
           
              <div style={{ position: "relative", display: "inline-block" }}>
                <button
                  className="organizer-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenFeedbackMenu(openFeedbackMenu === ev.id ? null : ev.id);
                    setOpenMenu(null);
                    setOpenViewMenu(null);
                  }}
                >
                  Feedback Form
                </button>

                {openFeedbackMenu === ev.id && (
                  <div className="dropdown-menu" onClick={(e) => e.stopPropagation()}>
                    <button
                      className="dropdown-item"
                      onClick={() => navigate(`/organizer/event/${ev.id}/feedback-builder`)}
                    >
                      Create Feedback Form
                    </button>
                    <button
                      className="dropdown-item"
                      onClick={() => deleteFeedbackForm(ev.id)}
                    >
                      Delete Feedback Form
                    </button>
                  </div>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
