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
const base_api = "https://ai-server-mongodb.onrender.com";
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

const AddShelterModal = ({ open, onClose, onAdd }) => {
  const [form, setForm] = useState({
    name: "",
    occupancy: 0,
    capacity: 100,
    status: "Moderate",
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
    if (!form.name.trim()) newErrors.name = "Shelter name is required";
    if (!hasLocation)
      newErrors.location = "Please click on the map to select a location!";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      await axios.post(`${base_api}/api/shelters`, {
        name: form.name.trim(),
        occupancy: Number(form.occupancy),
        capacity: Number(form.capacity),
        status: form.status,
        latitude: selectedLocation.lat,
        longitude: selectedLocation.lng,
      });

      onAdd(); // Refresh list
      onClose();
      setSelectedLocation(null); // Reset for next time
      alert(`"${form.name}" successfully added as evacuation center!`);
    } catch (err) {
      console.error("Error adding shelter:", err);
      alert("Failed to save. Please try again.");
    }
  };

  // Reset form when modal closes
  useEffect(() => {
    if (!open) {
      setForm({ name: "", occupancy: 0, capacity: 100, status: "Moderate" });
      setSelectedLocation(null);
      setErrors({});
    }
  }, [open]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>
        <Typography variant="h6">Add New Evacuation Center</Typography>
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
                Click anywhere on the map above to pin the evacuation center
                location.
              </Typography>
            </Alert>
          )}

          {/* Form Fields */}
          <TextField
            label="Shelter Name"
            name="name"
            value={form.name}
            onChange={handleChange}
            fullWidth
            required
            error={!!errors.name}
            helperText={errors.name || "e.g., Gerona Elementary School"}
            placeholder="School, gym, barangay hall, etc."
          />

          <Box sx={{ display: "flex", gap: 2 }}>
            <TextField
              label="Current Occupancy"
              name="occupancy"
              type="number"
              value={form.occupancy}
              onChange={handleChange}
              fullWidth
              InputProps={{ inputProps: { min: 0 } }}
              helperText="People currently staying"
            />
            <TextField
              label="Maximum Capacity"
              name="capacity"
              type="number"
              value={form.capacity}
              onChange={handleChange}
              fullWidth
              InputProps={{ inputProps: { min: 1 } }}
              helperText="Total it can hold"
            />
          </Box>

          <TextField
            select
            label="Status"
            name="status"
            value={form.status}
            onChange={handleChange}
            fullWidth
          >
            <MenuItem value="Moderate">🟢 Moderate (Plenty of space)</MenuItem>
            <MenuItem value="High">🟠 High (Almost full)</MenuItem>
            <MenuItem value="Critical">🔴 Critical (Overcapacity)</MenuItem>
          </TextField>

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
          disabled={!hasLocation || !form.name.trim()}
        >
          Save Evacuation Center
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddShelterModal;
