import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  Typography,
  Chip,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
} from "@mui/material";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import axios from "axios";

const base_api = "https://ai-server-mongodb.onrender.com";

const VehicleManagement = () => {
  const [vehicles, setVehicles] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: "",
    type: "Ambulance",
    plateNumber: "",
    status: "Available",
    location: "",
    lat: 0,
    lng: 0,
    driver: "",
    contactNumber: "",
    capacity: 0,
  });

  const vehicleTypes = [
    "Ambulance",
    "Fire Truck",
    "Rescue Vehicle",
    "Supply Truck",
    "Command Center",
  ];
  const statuses = ["Available", "Deployed", "Maintenance"];

  useEffect(() => {
    fetchVehicles();
    const interval = setInterval(fetchVehicles, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchVehicles = async () => {
    try {
      const res = await axios.get(`${base_api}/api/vehicles`);
      setVehicles(res.data);
    } catch (err) {
      console.error("Failed to fetch vehicles:", err);
    }
  };

  const handleOpenDialog = (vehicle = null) => {
    if (vehicle) {
      setForm(vehicle);
      setEditingId(vehicle._id);
    } else {
      setForm({
        name: "",
        type: "Ambulance",
        plateNumber: "",
        status: "Available",
        location: "",
        lat: 0,
        lng: 0,
        driver: "",
        contactNumber: "",
        capacity: 0,
      });
      setEditingId(null);
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingId(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]:
        name === "lat" || name === "lng" || name === "capacity"
          ? parseFloat(value)
          : value,
    }));
  };

  const handleSave = async () => {
    try {
      if (editingId) {
        await axios.put(`${base_api}/api/vehicles/${editingId}`, form);
      } else {
        await axios.post(`${base_api}/api/vehicles`, form);
      }
      fetchVehicles();
      handleCloseDialog();
    } catch (err) {
      console.error("Failed to save vehicle:", err);
      alert(err.response?.data?.error || "Failed to save vehicle");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this vehicle?")) {
      try {
        await axios.delete(`${base_api}/api/vehicles/${id}`);
        fetchVehicles();
      } catch (err) {
        console.error("Failed to delete vehicle:", err);
        alert("Failed to delete vehicle");
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Available":
        return "success";
      case "Deployed":
        return "warning";
      case "Maintenance":
        return "error";
      default:
        return "default";
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" sx={{ mb: 3, fontWeight: "bold" }}>
        🚗 Vehicle Management & Fleet Tracking
      </Typography>

      <Box sx={{ mb: 3, textAlign: "right" }}>
        <Button
          variant="contained"
          startIcon={<AddCircleOutlineIcon />}
          onClick={() => handleOpenDialog()}
        >
          Add Vehicle
        </Button>
      </Box>

      <Grid container spacing={2}>
        {vehicles.map((vehicle) => (
          <Grid item xs={12} sm={6} md={4} key={vehicle._id}>
            <Card
              sx={{ height: "100%", display: "flex", flexDirection: "column" }}
            >
              <CardContent sx={{ flexGrow: 1 }}>
                <Stack spacing={1}>
                  <Typography variant="h6" sx={{ fontWeight: "bold" }}>
                    {vehicle.name}
                  </Typography>
                  <Chip label={vehicle.type} size="small" color="info" />
                  <Chip
                    label={vehicle.status}
                    size="small"
                    color={getStatusColor(vehicle.status)}
                  />

                  <Typography variant="caption" display="block">
                    <strong>Plate:</strong> {vehicle.plateNumber}
                  </Typography>
                  <Typography variant="caption" display="block">
                    <strong>Driver:</strong> {vehicle.driver || "N/A"}
                  </Typography>
                  <Typography variant="caption" display="block">
                    <strong>Contact:</strong> {vehicle.contactNumber || "N/A"}
                  </Typography>
                  <Typography variant="caption" display="block">
                    <strong>Location:</strong> {vehicle.location || "N/A"}
                  </Typography>
                  <Typography variant="caption" display="block">
                    <strong>Capacity:</strong> {vehicle.capacity || 0}
                  </Typography>
                  <Typography
                    variant="caption"
                    display="block"
                    sx={{ color: "#666", mt: 1 }}
                  >
                    Coordinates: {vehicle.lat.toFixed(4)},{" "}
                    {vehicle.lng.toFixed(4)}
                  </Typography>
                </Stack>
              </CardContent>
              <Stack direction="row" spacing={1} sx={{ p: 1 }}>
                <Button
                  size="small"
                  startIcon={<EditIcon />}
                  onClick={() => handleOpenDialog(vehicle)}
                  variant="outlined"
                >
                  Edit
                </Button>
                <Button
                  size="small"
                  startIcon={<DeleteIcon />}
                  color="error"
                  onClick={() => handleDelete(vehicle._id)}
                  variant="outlined"
                >
                  Delete
                </Button>
              </Stack>
            </Card>
          </Grid>
        ))}
      </Grid>

      {vehicles.length === 0 && (
        <Paper sx={{ p: 4, textAlign: "center" }}>
          <Typography color="textSecondary">
            No vehicles registered yet.
          </Typography>
        </Paper>
      )}

      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {editingId ? "Edit Vehicle" : "Add New Vehicle"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 2 }}>
            <TextField
              label="Vehicle Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              fullWidth
            />
            <TextField
              select
              label="Vehicle Type"
              name="type"
              value={form.type}
              onChange={handleChange}
              fullWidth
            >
              {vehicleTypes.map((type) => (
                <MenuItem key={type} value={type}>
                  {type}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Plate Number"
              name="plateNumber"
              value={form.plateNumber}
              onChange={handleChange}
              fullWidth
            />
            <TextField
              select
              label="Status"
              name="status"
              value={form.status}
              onChange={handleChange}
              fullWidth
            >
              {statuses.map((status) => (
                <MenuItem key={status} value={status}>
                  {status}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Location"
              name="location"
              value={form.location}
              onChange={handleChange}
              fullWidth
              placeholder="e.g., Barangay Poblacion"
            />
            <TextField
              label="Latitude"
              name="lat"
              type="number"
              value={form.lat}
              onChange={handleChange}
              fullWidth
              step="0.0001"
            />
            <TextField
              label="Longitude"
              name="lng"
              type="number"
              value={form.lng}
              onChange={handleChange}
              fullWidth
              step="0.0001"
            />
            <TextField
              label="Driver Name"
              name="driver"
              value={form.driver}
              onChange={handleChange}
              fullWidth
            />
            <TextField
              label="Contact Number"
              name="contactNumber"
              value={form.contactNumber}
              onChange={handleChange}
              fullWidth
            />
            <TextField
              label="Capacity"
              name="capacity"
              type="number"
              value={form.capacity}
              onChange={handleChange}
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>
            {editingId ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default VehicleManagement;
