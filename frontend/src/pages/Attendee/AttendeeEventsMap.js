import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import "../../styles/AttendeeTheme.css";

export default function AttendeeEventsMap() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const load = async () => {
      // 1. Get all public events
      const allEvents = await api.get("/event/public");

      // 2. Get events the attendee is registered for
      const myRegs = await api.get("/registration/my-registrations");

      const registeredIds = new Set(myRegs.data.map(r => r.id));

      // 3. Build markers
      const markers = allEvents.data
        .map(ev => {
          if (!ev.location) return null;

          const parts = ev.location.split(",");
          if (parts.length !== 2) return null;

          const lat = parseFloat(parts[0]);
          const lon = parseFloat(parts[1]);
          if (isNaN(lat) || isNaN(lon)) return null;

          return {
            id: ev.id,
            lat,
            lng: lon,
            name: ev.title,
            description: ev.description,
            date: new Date(ev.startDate).toLocaleString("en-GB"),
            capacity: ev.capacity,
            deadline: ev.registrationDeadline
              ? new Date(ev.registrationDeadline).toLocaleString("en-GB")
              : null,

           location: ev.location,
           color: registeredIds.has(ev.id) ? "green" : "blue"
          };
        })
        .filter(Boolean);

      if (window.initMap) window.initMap(markers);
      setEvents(allEvents.data);
    };

    load();
  }, []);

  return (
    <div className="attendee-page">
      <h2>Events Map</h2>
      <div id="map" style={{ height: "500px", borderRadius: "10px" }}></div>
    </div>
  );
}
