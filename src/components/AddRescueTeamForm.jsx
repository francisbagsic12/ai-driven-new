import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  MenuItem,
  Stack,
  Typography,
  Box,
  Alert,
} from "@mui/material";
import { useState, useEffect } from "react";
import axios from "axios";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix Leaflet default icon issue in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Mini Map Click Handler
function MiniMapClick({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng);
    },
  });
  return null;
}
const base_api = "https://ai-server-mongodb.onrender.com";

const AddRescueTeamForm = ({ open, onClose, onAdd }) => {
  const [form, setForm] = useState({
    name: "",
    status: "",
    contact_person: "",
    contact_number: "",
  });

  const [selectedLocation, setSelectedLocation] = useState(null); // { lat, lng }
  const [errors, setErrors] = useState({});

  const hasLocation = selectedLocation !== null;
  const displayCoords = hasLocation
    ? `${selectedLocation.lat.toFixed(6)}, ${selectedLocation.lng.toFixed(6)}`
    : null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleLocationSelect = (latlng) => {
    setSelectedLocation({ lat: latlng.lat, lng: latlng.lng });
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Team name is required";
    if (!hasLocation)
      newErrors.location = "Please click on the map to select a location!";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      await axios.post(`${base_api}/api/rescue-teams`, {
        name: form.name.trim(),
        status: form.status,
        contact_person: form.contact_person.trim(),
        contact_number: form.contact_number.trim(),
        latitude: selectedLocation.lat,
        longitude: selectedLocation.lng,
      });

      onAdd(); // Refresh list
      onClose();
      setSelectedLocation(null); // Reset for next time
      alert(`"${form.name}" successfully added as rescue team!`);
    } catch (err) {
      console.error("Error adding rescue team:", err);
      alert("Failed to save. Please try again.");
    }
  };

  // Reset form when modal closes
  useEffect(() => {
    if (!open) {
      setForm({ name: "", status: "", contact_person: "", contact_number: "" });
      setSelectedLocation(null);
      setErrors({});
    }
  }, [open]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>
        <Typography variant="h6">Add New Rescue Team</Typography>
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={3}>
          {/* Mini Map - Click to Pin */}
          <Box
            sx={{
              height: 300,
              borderRadius: 2,
              overflow: "hidden",
              boxShadow: 3,
              position: "relative",
            }}
          >
            <MapContainer
              center={[15.4833, 120.9667]} // Default center (e.g., Central Luzon)
              zoom={10}
              style={{ height: "100%", width: "100%" }}
              scrollWheelZoom={true}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution="&copy; OpenStreetMap contributors"
              />

              <MiniMapClick onLocationSelect={handleLocationSelect} />

              {/* Selected Pin Marker */}
              {hasLocation && (
                <Marker
                  position={[selectedLocation.lat, selectedLocation.lng]}
                  icon={L.divIcon({
                    className: "selected-pin",
                    html: `
                      <div style="
                        background: #1976d2;
                        width: 36px;
                        height: 36px;
                        border-radius: 50%;
                        border: 4px solid white;
                        box-shadow: 0 0 15px rgba(25,118,210,0.8);
                        animation: pulse 2s infinite;
                      "></div>
                      <style>
                        @keyframes pulse {
                          0% { box-shadow: 0 0 0 0 rgba(25,118,210,0.7); }
                          70% { box-shadow: 0 0 0 15px rgba(25,118,210,0); }
                          100% { box-shadow: 0 0 0 0 rgba(25,118,210,0); }
                        }
                      </style>
                    `,
                    iconSize: [36, 36],
                    iconAnchor: [18, 18],
                  })}
                />
              )}
            </MapContainer>

            {/* Overlay Instruction */}
            <Box
              sx={{
                position: "absolute",
                top: 10,
                left: "50%",
                transform: "translateX(-50%)",
                bgcolor: "rgba(0,0,0,0.7)",
                color: "white",
                px: 2,
                py: 1,
                borderRadius: 2,
                zIndex: 1000,
                fontWeight: "bold",
              }}
            >
              📍 Click on the map to select location
            </Box>
          </Box>

          {/* Location Confirmation */}
          {hasLocation ? (
            <Alert severity="success" sx={{ borderRadius: 2 }}>
              <Typography fontWeight="bold">Location Selected!</Typography>
              <Typography variant="body2">
                Coordinates: {displayCoords}
              </Typography>
            </Alert>
          ) : (
            <Alert severity="warning" sx={{ borderRadius: 2 }}>
              <Typography fontWeight="bold">
                No location selected yet
              </Typography>
              <Typography variant="body2">
                Click anywhere on the map above to pin the rescue team location.
              </Typography>
            </Alert>
          )}

          {/* Form Fields */}
          <TextField
            label="Team Name"
            name="name"
            value={form.name}
            onChange={handleChange}
            fullWidth
            required
            error={!!errors.name}
            helperText={errors.name || "e.g., Alpha Rescue Team"}
            placeholder="Enter team name"
          />

          <TextField
            select
            label="Status"
            name="status"
            value={form.status}
            onChange={handleChange}
            fullWidth
            required
          >
            <MenuItem value="Ready">🟢 Ready</MenuItem>
            <MenuItem value="Deployed">🟠 Deployed</MenuItem>
            <MenuItem value="Resting">🔴 Resting</MenuItem>
          </TextField>

          <TextField
            label="Contact Person"
            name="contact_person"
            value={form.contact_person}
            onChange={handleChange}
            fullWidth
            required
            placeholder="e.g., Juan Dela Cruz"
          />

          <TextField
            label="Contact Number"
            name="contact_number"
            value={form.contact_number}
            onChange={handleChange}
            fullWidth
            required
            placeholder="e.g., +63 912 345 6789"
          />

          {errors.location && (
            <Typography color="error" variant="body2">
              {errors.location}
            </Typography>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ p: 3, gap: 2 }}>
        <Button onClick={onClose} size="large" variant="outlined">
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          color="success"
          size="large"
          disabled={!hasLocation || !form.name.trim() || !form.status}
        >
          Save Rescue Team
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddRescueTeamForm;
