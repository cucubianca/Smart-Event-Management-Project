import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { useParams } from "react-router-dom";
import "../../styles/OrganizerTheme.css";

export default function GenerateQrPage() {
  const { id } = useParams();
  const [qr, setQr] = useState(null);

  useEffect(() => {
    api.get(`/event/${id}/generate-qr`).then((res) => setQr(res.data));
  }, [id]);

  if (!qr) return <p>Generating QR...</p>;

  return (
    <div className="organizer-page">
      <h1>QR Code for Event #{id}</h1>

      <img
        src={`data:image/png;base64,${qr.qrBase64}`}
        alt="QR Code"
        style={{ width: "300px", height: "300px" }}
      />

      <p>Token: {qr.token}</p>
      <p>Share this QR with attendees.</p>
    </div>
  );
}
