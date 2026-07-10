import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import "../../styles/AttendeeTheme.css";

const parseDate = (d) => {
  if (!d) return null;
  return new Date(d.endsWith("Z") ? d : d + "Z");
};

export default function AttendeeEventsMap() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const load = async () => {
      const allEvents = await api.get("/event/public");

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
            date: parseDate(ev.startDate).toLocaleString("en-GB"),
            dateRaw: ev.startDate,
            capacity: ev.capacity,
            deadline: ev.registrationDeadline
              ? parseDate(ev.registrationDeadline).toLocaleString("en-GB")
              : null,
            location: ev.location,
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
