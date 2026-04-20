import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import getLocation from "../utils/getLocation";
import getAddress from "../utils/getAddress";
import InfoCard from "../components/InfoCard";
import SearchBar from "../components/SearchBar";
import FloatingReporticon from "../components/FloatingReportIcon";

import { Box, Typography, Chip, Button } from "@mui/material";
import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

import { io } from "socket.io-client";
import L from "leaflet";
import axios from "axios";

import address from "../utils/context";
import latLng from "../utils/locationPoint";

import "../pages/loader.css";
const base_api = "https://ai-server-mongodb.onrender.com";
const socket = io("https://ai-server-mongodb.onrender.com", {
  transports: ["websocket"],
});

function CustomMap() {
  const navigate = useNavigate();
  const mapRef = useRef(null);

  const [currentLocation, setCurrentLocation] = useState(null);
  const [placeName, setPlaceName] = useState({
    village: "",
    town: "",
    state: "",
  });
  const [reports, setReports] = useState([]);
  const [shelters, setShelters] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch shelters every 30 seconds
  useEffect(() => {
    const fetchShelters = async () => {
      try {
        const res = await axios.get(`${base_api}/api/shelters`);
        setShelters(res.data);
      } catch (err) {
        console.error("Failed to load evacuation centers:", err);
      }
    };
    fetchShelters();
    const interval = setInterval(fetchShelters, 30000);
    return () => clearInterval(interval);
  }, []);

  // Socket reports
  useEffect(() => {
    const fetchReports = () => socket.emit("getReports");
    if (socket.connected) fetchReports();
    else socket.on("connect", fetchReports);
    return () => socket.off("connect", fetchReports);
  }, []);

  useEffect(() => {
    socket.on("updateReports", (incoming) => {
      const parsed = incoming.map((r) => ({
        ...r,
        helpTypes: (() => {
          try {
            return JSON.parse(r.helpTypes || "[]");
          } catch {
            return [];
          }
        })(),
      }));
      setReports(parsed);
      setLoading(false);
    });
    return () => socket.off("updateReports");
  }, []);

  // Fit map to show everything
  useEffect(() => {
    if (!mapRef.current || (!reports.length && !shelters.length)) return;

    const points = [
      ...reports.filter((r) => r.lat && r.lng).map((r) => [r.lat, r.lng]),
      ...shelters
        .filter((s) => s.latitude && s.longitude)
        .map((s) => [s.latitude, s.longitude]),
    ];

    if (points.length > 0) {
      const bounds = L.latLngBounds(points);
      if (bounds.isValid()) {
        mapRef.current.fitBounds(bounds, { padding: [80, 80], maxZoom: 16 });
      }
    }
  }, [reports, shelters]);

  // User location
  useEffect(() => {
    let mounted = true;
    const init = async () => {
      try {
        setLoading(true);
        const loc = await getLocation();
        if (!mounted) return;
        const addr = await getAddress(loc.lat, loc.lng);
        if (!mounted) return;

        const locationData = {
          lat: loc.lat,
          lng: loc.lng,
          village: addr.village || "Unknown Barangay",
          town: addr.town || "Unknown Town",
          state: addr.state || "Unknown Province",
        };

        let userId = localStorage.getItem("userId") || crypto.randomUUID();
        localStorage.setItem("userId", userId);

        setCurrentLocation(locationData);
        setPlaceName(locationData);
        socket.emit("sendLocation", { ...locationData, userId });
      } catch (err) {
        alert("Please allow location access to view the map properly.");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    init();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading || !currentLocation) {
    return (
      <div className="loader-wrapper">
        <div className="loader"></div>
        <Typography variant="body1" sx={{ mt: 2, color: "white" }}>
          Loading map and evacuation centers...
        </Typography>
      </div>
    );
  }

  return (
    <Box sx={{ position: "relative", height: "100vh", width: "100vw" }}>
      <SearchBar />

      {/* Admin Button */}
      <Box
        onClick={() => navigate("/adminLogin")}
        sx={{
          position: "absolute",
          top: { xs: 12, md: 24 },
          right: { xs: 12, md: 24 },
          zIndex: 1000,
          bgcolor: "white",
          borderRadius: "50%",
          p: 1.5,
          boxShadow: 6,
          cursor: "pointer",
          width: { xs: 56, md: 68 },
          height: { xs: 56, md: 68 },
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "0.3s",
          "&:hover": { transform: "scale(1.2)", boxShadow: 10 },
        }}
      >
        <img
          src="https://cdn-icons-png.flaticon.com/512/149/149071.png"
          alt="Admin"
          style={{ width: "80%", height: "80%", objectFit: "contain" }}
        />
      </Box>

      <address.Provider value={placeName}>
        <latLng.Provider value={currentLocation}>
          <MapContainer
            center={[currentLocation.lat, currentLocation.lng]}
            zoom={15}
            style={{ height: "100%", width: "100%" }}
            scrollWheelZoom={true}
            whenCreated={(map) => (mapRef.current = map)}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
            />

            {/* Disaster Reports - Small colored circles */}
            {reports.map((report, i) => {
              if (!report.lat || !report.lng) return null;

              const color =
                {
                  Critical: "#d32f2f",
                  Urgent: "#f57c00",
                  Moderate: "#388e3c",
                }[report.urgency] || "#757575";

              return (
                <Marker
                  key={`report-${report.id || i}`}
                  position={[report.lat, report.lng]}
                  icon={L.divIcon({
                    html: `<div style="background:${color}; width:24px; height:24px; border-radius:50%; border:3px solid white; box-shadow:0 2px 8px rgba(0,0,0,0.4);"></div>`,
                    iconSize: [24, 24],
                    iconAnchor: [12, 12],
                  })}
                >
                  <Popup>
                    <Box sx={{ minWidth: 260, p: 1.5 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        ⚠️ Disaster Report
                      </Typography>
                      <Typography variant="body2">
                        📍 {report.village}, {report.town}, {report.state}
                      </Typography>
                      <InfoCard report={report} />
                    </Box>
                  </Popup>
                </Marker>
              );
            })}

            {/* EVACUATION CENTERS - With Directions from Current Location */}
            {shelters.map((shelter) => {
              if (!shelter.latitude || !shelter.longitude) return null;

              const statusColor =
                {
                  Moderate: "#388e3c",
                  High: "#f57c00",
                  Critical: "#d32f2f",
                }[shelter.status] || "#424242";

              const occupancyRate =
                shelter.capacity > 0
                  ? Math.round((shelter.occupancy / shelter.capacity) * 100)
                  : 0;

              const statusText = {
                Moderate: "Safe – Plenty of space",
                High: "Almost full",
                Critical: "OVERCAPACITY!",
              }[shelter.status];

              // Open Google Maps with directions from user's current location
              const openDirectionsFromCurrentLocation = () => {
                if (!currentLocation?.lat || !currentLocation?.lng) {
                  alert(
                    "Location access is needed for accurate directions. Please allow location permission.",
                  );
                  // Fallback: open Google Maps without origin (it will ask)
                  window.open(
                    `https://www.google.com/maps/dir/?api=1&destination=${shelter.latitude},${shelter.longitude}&travelmode=driving`,
                    "_blank",
                  );
                  return;
                }

                const origin = `${currentLocation.lat},${currentLocation.lng}`;
                const destination = `${shelter.latitude},${shelter.longitude}`;

                const url =
                  `https://www.google.com/maps/dir/?api=1` +
                  `&origin=${origin}` +
                  `&destination=${destination}` +
                  `&travelmode=driving`; // Change to "walking" if needed

                window.open(url, "_blank");
              };

              return (
                <Marker
                  key={`shelter-${shelter.id}`}
                  position={[shelter.latitude, shelter.longitude]}
                  icon={L.divIcon({
                    className: "evac-center-marker",
                    html: `
          <div style="
            background: ${statusColor};
            width: 48px;
            height: 48px;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            border: 5px solid white;
            box-shadow: 0 6px 20px rgba(0,0,0,0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
            animation: glow 2s infinite alternate;
          ">
            <span style="transform: rotate(45deg);">🏠</span>
          </div>
          <style>
            @keyframes glow {
              from { box-shadow: 0 6px 20px rgba(0,0,0,0.5); }
              to { box-shadow: 0 6px 30px ${statusColor}88; }
            }
          </style>
        `,
                    iconSize: [48, 48],
                    iconAnchor: [24, 48],
                    popupAnchor: [0, -48],
                  })}
                >
                  <Popup>
                    <Box sx={{ p: 2, minWidth: 300, textAlign: "center" }}>
                      <Typography variant="h5" gutterBottom fontWeight="bold">
                        🏠 {shelter.name}
                      </Typography>

                      <Chip
                        label={shelter.status}
                        color={
                          shelter.status === "Critical"
                            ? "error"
                            : shelter.status === "High"
                              ? "warning"
                              : "success"
                        }
                        sx={{
                          mb: 2,
                          fontWeight: "bold",
                          height: 36,
                          fontSize: "1rem",
                        }}
                      />

                      <Typography variant="body1" sx={{ my: 1 }}>
                        <strong>Capacity:</strong> {shelter.occupancy} /{" "}
                        {shelter.capacity} people
                      </Typography>

                      <Typography
                        variant="h6"
                        color={
                          occupancyRate > 90 ? "error.main" : "text.primary"
                        }
                        sx={{ my: 1 }}
                      >
                        {occupancyRate}% Full
                      </Typography>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: "block", mb: 2 }}
                      >
                        Last updated:{" "}
                        {new Date(shelter.updated_at).toLocaleString()}
                      </Typography>

                      <Typography
                        variant="body2"
                        sx={{
                          mb: 3,
                          fontStyle: "italic",
                          color: "success.main",
                          fontWeight: "bold",
                        }}
                      >
                        {statusText}
                      </Typography>

                      {/* DIRECTIONS FROM CURRENT LOCATION BUTTON */}
                      <Button
                        variant="contained"
                        color="primary"
                        size="large"
                        fullWidth
                        onClick={openDirectionsFromCurrentLocation}
                        sx={{
                          py: 1.8,
                          fontSize: "1.15rem",
                          fontWeight: "bold",
                          borderRadius: 3,
                          boxShadow: 6,
                          textTransform: "none",
                          "&:hover": {
                            boxShadow: 10,
                            transform: "translateY(-2px)",
                          },
                        }}
                        startIcon={<span style={{ fontSize: "28px" }}>📍</span>}
                      >
                        Directions from My Location
                      </Button>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ mt: 2, display: "block" }}
                      >
                        Opens in Google Maps • Real-time navigation
                      </Typography>
                    </Box>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>

          <FloatingReporticon />
        </latLng.Provider>
      </address.Provider>
    </Box>
  );
}

export default CustomMap;
