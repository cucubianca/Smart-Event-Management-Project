import React, { useState } from "react";
import api from "../../api/axios";
import { useParams } from "react-router-dom";
import "../../styles/OrganizerTheme.css";

export default function GenerateQrPage() {
  const { id } = useParams();

  const [expiration, setExpiration] = useState("");
  const [qr, setQr] = useState(null);

  const generateQr = async () => {
    if (!expiration) {
      alert("Please select an expiration date and time.");
      return;
    }

    try {
      const res = await api.post(`/attendance/${id}/generate-qr`, {
        expirationTime: new Date(expiration).toISOString()
      });
      setQr(res.data);
    } catch (err) {
      console.error(err);
      alert("Error generating QR");
    }
  };

  return (
    <div className="organizer-page">
      <h1>Generate QR Code for Event #{id}</h1>
      <label>QR Valid Until:</label>
      <input
        type="datetime-local"
        value={expiration}
        onChange={(e) => setExpiration(e.target.value)}
        className="organizer-input"
      />
      <button className="organizer-btn" onClick={generateQr}>
        Generate QR
      </button>

 
      {qr && (
        <div style={{ marginTop: "20px" }}>
          <img
            src={`data:image/png;base64,${qr.qrBase64}`}
            alt="QR Code"
            style={{ width: "300px", height: "300px" }}
          />
          <p>Token: {qr.token}</p>
          <p>Expires at: {qr.expiration}</p>
        </div>
      )}
    </div>
  );
}
