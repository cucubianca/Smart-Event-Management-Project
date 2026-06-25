import React, { useEffect, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { useNavigate, useParams } from "react-router-dom";
import "../../styles/AttendeeTheme.css";

export default function MobileQRScanner() {
  const navigate = useNavigate();
  const { id } = useParams();

  const scannerRef = useRef(null);
const stopCameraTracks = () => {
  const scanner = scannerRef.current;

  // Stop html5-qrcode internal streams (covers all versions)
  const possibleStreams = [
    scanner?._localMediaStream,
    scanner?._mediaStream,
    scanner?._cameraStream
  ];

  possibleStreams.forEach((stream) => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }
  });

  // Fallback: stop any leftover <video> stream
  const video = document.querySelector("video");
  const stream = video?.srcObject;
  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
  }
};

  const isRunningRef = useRef(false);

  useEffect(() => {
    const scanner = new Html5Qrcode("qr-reader");
    scannerRef.current = scanner;

    const startScanner = async () => {
      try {
        const devices = await Html5Qrcode.getCameras();

        if (!devices || devices.length === 0) {
          alert("No camera found.");
          return;
        }

        // Pick the back camera (usually the last one)
        const backCameraId = devices[devices.length - 1].id;

        await navigator.mediaDevices.getUserMedia({ video: true });

        await scanner.start(
          backCameraId,
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
          },
        (decodedText) => {
         // Stop scanner safely
          if (scanner._isScanning) {
            scanner.stop().catch(() => {});
          }

          // Fully stop camera hardware
          stopCameraTracks();

          isRunningRef.current = false;


          // Clean and parse QR content
          const cleaned = decodedText.trim().replace(/\s+/g, "");
          const parts = cleaned.split(";");

          const token = parts[1]?.split(":")[1]?.trim();
          if (!token) {
            alert("Invalid QR format");
            isRunningRef.current = false;
            return;
          }

          // Navigate with the extracted token only
          setTimeout(() => {
            navigate(`/attendee/attendance-info/${id}?token=${encodeURIComponent(token)}`);
          }, 150);
        },

          () => {}
        );

        isRunningRef.current = true;
      } catch (err) {
        console.error("Camera start failed:", err);
        alert("Camera could not start. Try on your phone.");
      }
    };

        startScanner();
    return () => {
      setTimeout(() => {
        if (scannerRef.current && scannerRef.current._isScanning) {
          scannerRef.current.stop().catch(() => {});
        }
        stopCameraTracks();
        isRunningRef.current = false;
      }, 200);
    };
    }, [id, navigate]);

  return (
    <div className="qr-fullscreen">
      <div id="qr-reader" className="qr-reader"></div>

    <button
      className="qr-exit-btn"
      onClick={() => {
        if (isRunningRef.current && scannerRef.current) {
          if (scannerRef.current && scannerRef.current._isScanning) {
            scannerRef.current.stop().catch(() => {});
          }
          stopCameraTracks();
          isRunningRef.current = false;
          navigate(-1);

        }
      }}
    >
      Close Scanner
    </button>

    </div>
  );
}
