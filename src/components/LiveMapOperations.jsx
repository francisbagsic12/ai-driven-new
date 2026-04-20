import React, { useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  LayerGroup,
} from "react-leaflet";
import L from "leaflet";
import axios from "axios";
import {
  Paper,
  Box,
  Grid,
  Switch,
  FormControlLabel,
  Typography,
  Card,
  CardContent,
  Chip,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
} from "@mui/material";
import { io } from "socket.io-client";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PersonIcon from "@mui/icons-material/Person";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";

const base_api = "https://ai-server-mongodb.onrender.com";

// Custom icons
const createCustomIcon = (color, icon) => {
  return L.divIcon({
    className: "custom-map-icon",
    html: `
      <div style="
        background-color: ${color};
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 3px solid white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        font-size: 18px;
      ">
        ${icon}
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  });
};

const reportIcon = createCustomIcon("#2196F3", "📍");
const rescueIcon = createCustomIcon("#F44336", "🚨");
const highRiskIcon = createCustomIcon("#FF6B00", "⚠️");
const assignedReportIcon = createCustomIcon("#FFC107", "🚑");
const vehicleIcon = createCustomIcon("#4CAF50", "🚗");

const LiveMapOperations = () => {
  const [reports, setReports] = useState([]);
  const [rescueTeams, setRescueTeams] = useState([]);
  const [highRiskAreas, setHighRiskAreas] = useState([]);
  const [showReports, setShowReports] = useState(true);
  const [showRescueTeams, setShowRescueTeams] = useState(true);
  const [showRiskAreas, setShowRiskAreas] = useState(true);
  const [showVehicles, setShowVehicles] = useState(true);
  const [mapCenter, setMapCenter] = useState([14.5995, 120.9842]);
  const [socket, setSocket] = useState(null);
  const [stats, setStats] = useState({
    activeReports: 0,
    activeTeams: 0,
    alertLevel: "Green",
  });
  const [vehicles, setVehicles] = useState([]);
  const [operations, setOperations] = useState([]);
  const [assignedJobs, setAssignedJobs] = useState({});
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [assignForm, setAssignForm] = useState({ teamId: "", vehicleId: "" });
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // Initialize Socket.IO
  useEffect(() => {
    const newSocket = io(base_api, {
      reconnection: true,
      reconnectionDelay: 1000,
    });

    newSocket.on("connect", () => {
      console.log("Live Map connected to Socket.IO");
    });

    newSocket.on("newReport", (newReport) => {
      console.log("New report received:", newReport);
      if (newReport.lat && newReport.lng) {
        setReports((prev) => [newReport, ...prev]);
      }
    });

    newSocket.on("updateReports", (updatedReports) => {
      console.log("Reports updated via socket:", updatedReports?.length || 0);
      const validReports = (updatedReports || []).filter(
        (r) => r.lat != null && r.lng != null,
      );
      console.log("Valid reports from socket:", validReports.length);
      setReports(validReports);
    });

    newSocket.on("teamLocationUpdate", (updatedTeam) => {
      console.log("Team location updated:", updatedTeam);
      setRescueTeams((prev) =>
        prev.map((t) => (t._id === updatedTeam._id ? updatedTeam : t)),
      );
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, []);

  // Fetch initial data
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  // Fetch reports and rescue teams
  const fetchData = async () => {
    try {
      const [reportsRes, teamsRes, vehiclesRes, operationsRes] = await Promise.all([
        axios.get(`${base_api}/api/reports`),
        axios.get(`${base_api}/api/rescue-teams`),
        axios.get(`${base_api}/api/vehicles`),
        axios.get(`${base_api}/api/operations`),
      ]);

      const reportsData = reportsRes.data || [];
      const teamsData = teamsRes.data || [];
      const vehiclesData = vehiclesRes.data || [];
      const operationsData = operationsRes.data || [];

      const validReports = reportsData.filter(
        (r) => r.lat != null && r.lng != null,
      );
      console.log(
        "Fetched reports:",
        reportsData.length,
        "Valid reports:",
        validReports.length,
      );
      setReports(validReports);

      const validTeams = teamsData.filter((t) => t.location || t.lat || t.latitude);
      setRescueTeams(validTeams);

      setVehicles(vehiclesData);
      setOperations(operationsData);

      setStats({
        activeReports: validReports.length,
        activeTeams: validTeams.length,
        alertLevel:
          validReports.length > 10
            ? "Red"
            : validReports.length > 5
              ? "Yellow"
              : "Green",
      });

      console.log("Fetched teams:", teamsData.length, "Valid teams:", validTeams.length);
      console.log("Teams data sample:", teamsData.slice(0, 1));
    } catch (err) {
      console.error("Failed to fetch map data:", err);
    }
  };

  const getReportKey = (report) =>
    report._id || report.id || `${report.lat}-${report.lng}`;

  const openAssignDialog = (report) => {
    setSelectedReport(report);
    setAssignForm({ teamId: "", vehicleId: "" });
    setAssignDialogOpen(true);
  };

  const closeAssignDialog = () => {
    setAssignDialogOpen(false);
    setSelectedReport(null);
  };

  const updateAssignField = (e) => {
    const { name, value } = e.target;
    setAssignForm((prev) => ({ ...prev, [name]: value }));
  };

  const availableTeams = rescueTeams.filter((team) => {
    const status = (team.status || "").toString().toLowerCase();
    return status === "ready" || status === "standby" || status === "active" || status === "available";
  });

  useEffect(() => {
    console.log("Rescue Teams count:", rescueTeams.length);
    console.log("Available Teams count:", availableTeams.length);
    console.log("Available Teams:", availableTeams);
  }, [rescueTeams, availableTeams]);

  const availableVehicles = vehicles.filter(
    (vehicle) =>
      (vehicle.status || "").toString().toLowerCase() === "available",
  );

  const assignReport = async () => {
    if (!selectedReport || !assignForm.teamId || !assignForm.vehicleId) return;

    const team = rescueTeams.find((t) => t._id === assignForm.teamId);
    const vehicle = vehicles.find((v) => v._id === assignForm.vehicleId);

    try {
      const response = await axios.post(`${base_api}/api/operations`, {
        name: `Rescue for ${selectedReport.reporterName || "Incident"}`,
        lead: team?.name || "Rescue Team",
        location: `${selectedReport.lat.toFixed(4)}, ${selectedReport.lng.toFixed(4)}`,
        assignedTeam: team?.name || "",
        assignedVehicle: vehicle?.type || "",
        status: "Active",
        reportId: getReportKey(selectedReport),
      });

      const jobKey = getReportKey(selectedReport);
      setAssignedJobs((prev) => ({
        ...prev,
        [jobKey]: {
          team,
          vehicle,
          operation: response.data,
        },
      }));

      // Remove the report from the map immediately after assignment
      setReports((prev) => prev.filter((r) => getReportKey(r) !== jobKey));

      setNotification({
        open: true,
        message: `Operation created! Team ${team?.name} and ${vehicle?.type} assigned.`,
        severity: "success",
      });

      closeAssignDialog();

      if (socket) {
        socket.emit("operationCreated", {
          operation: response.data,
          team,
          vehicle,
        });
      }
    } catch (err) {
      console.error("Assignment failed:", err);
      setNotification({
        open: true,
        message: "Failed to create operation",
        severity: "error",
      });
    }
  };

  const completeReportAssignment = async (report) => {
    const jobKey = getReportKey(report);
    const job = assignedJobs[jobKey];

    if (!job) return;

    try {
      await axios.put(
        `${base_api}/api/operations/${job.operation._id}/status`,
        { status: "Completed" },
      );

      setAssignedJobs((prev) => {
        const newJobs = { ...prev };
        delete newJobs[jobKey];
        return newJobs;
      });

      // Report is already removed from map after assignment, no need to remove again

      setNotification({
        open: true,
        message: "Operation marked as completed!",
        severity: "success",
      });

      if (socket) {
        socket.emit("operationCompleted", {
          operation: job.operation,
          report,
        });
      }
    } catch (err) {
      console.error("Failed to complete operation:", err);
      setNotification({
        open: true,
        message: "Failed to complete operation",
        severity: "error",
      });
    }
  };

  const completeOperation = async (operationId) => {
    try {
      await axios.put(
        `${base_api}/api/operations/${operationId}/status`,
        { status: "Completed" },
      );

      setOperations((prev) =>
        prev.map((op) =>
          op._id === operationId ? { ...op, status: "Completed" } : op
        )
      );

      setNotification({
        open: true,
        message: "Operation marked as completed!",
        severity: "success",
      });
    } catch (err) {
      console.error("Failed to complete operation:", err);
      setNotification({
        open: true,
        message: "Failed to complete operation",
        severity: "error",
      });
    }
  };

  return (
    <Box sx={{ p: 3, width: "100%" }}>
      <Typography variant="h5" sx={{ mb: 2, fontWeight: "bold" }}>
        Live Situational Awareness Map
      </Typography>

      {/* Statistics Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <LocationOnIcon sx={{ color: "#2196F3", fontSize: 28 }} />
                <Box>
                  <Typography color="textSecondary" variant="small">
                    Active Reports
                  </Typography>
                  <Typography variant="h6">{stats.activeReports}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <PersonIcon sx={{ color: "#F44336", fontSize: 28 }} />
                <Box>
                  <Typography color="textSecondary" variant="small">
                    Active Teams
                  </Typography>
                  <Typography variant="h6">{stats.activeTeams}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    bgcolor:
                      stats.alertLevel === "Red"
                        ? "#F44336"
                        : stats.alertLevel === "Yellow"
                          ? "#FFC107"
                          : "#4CAF50",
                  }}
                />
                <Box>
                  <Typography color="textSecondary" variant="small">
                    Alert Level
                  </Typography>
                  <Typography variant="h6">{stats.alertLevel}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Layer Controls */}
      <Paper sx={{ p: 2, mb: 2, backgroundColor: "#f5f5f5" }}>
        <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: "bold" }}>
          Map Layers
        </Typography>
        <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
          <FormControlLabel
            control={
              <Switch
                checked={showReports}
                onChange={(e) => setShowReports(e.target.checked)}
              />
            }
            label="Report Locations (Blue)"
          />
          <FormControlLabel
            control={
              <Switch
                checked={showRescueTeams}
                onChange={(e) => setShowRescueTeams(e.target.checked)}
              />
            }
            label="Rescue Teams (Red)"
          />
          <FormControlLabel
            control={
              <Switch
                checked={showRiskAreas}
                onChange={(e) => setShowRiskAreas(e.target.checked)}
              />
            }
            label="High-Risk Areas (Orange)"
          />
          <FormControlLabel
            control={
              <Switch
                checked={showVehicles}
                onChange={(e) => setShowVehicles(e.target.checked)}
              />
            }
            label="Vehicles (Green)"
          />
        </Box>
      </Paper>

      {/* Map */}
      <Paper sx={{ overflow: "hidden", borderRadius: 2, height: 600, mb: 3 }}>
        <MapContainer
          center={mapCenter}
          zoom={13}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />

          {/* Report Location Markers */}
          {showReports && (
            <LayerGroup>
              {reports.map((report, idx) => {
                const reportKey = getReportKey(report);
                const job = assignedJobs[reportKey];
                return (
                  <Marker
                    key={`report-${idx}`}
                    position={[report.lat, report.lng]}
                    icon={job ? assignedReportIcon : reportIcon}
                  >
                    <Popup>
                      <Box
                        sx={{
                          minWidth: 220,
                          display: "flex",
                          flexDirection: "column",
                          gap: 1,
                        }}
                      >
                        <Typography
                          variant="subtitle2"
                          sx={{ fontWeight: "bold" }}
                        >
                          {job ? "🚑 Rescue On the Way" : "📍 Report"}
                        </Typography>
                        <Typography variant="caption" display="block">
                          <strong>Reporter:</strong>{" "}
                          {report.reporterName || "Anonymous"}
                        </Typography>
                        <Typography variant="caption" display="block">
                          <strong>Urgency:</strong>{" "}
                          <Chip
                            label={report.urgency || "Medium"}
                            size="small"
                            color={
                              report.urgency === "High"
                                ? "error"
                                : report.urgency === "Low"
                                  ? "success"
                                  : "warning"
                            }
                            sx={{ ml: 0.5 }}
                          />
                        </Typography>
                        <Typography variant="caption" display="block">
                          <strong>Location:</strong> {report.lat.toFixed(4)},{" "}
                          {report.lng.toFixed(4)}
                        </Typography>
                        <Typography variant="caption" display="block">
                          <strong>Help Types:</strong>{" "}
                          {report.helpTypes?.join(", ") || "Not specified"}
                        </Typography>
                        <Typography
                          variant="caption"
                          display="block"
                          sx={{ mt: 1 }}
                        >
                          <strong>Time:</strong>{" "}
                          {new Date(report.createdAt).toLocaleTimeString()}
                        </Typography>
                        {job ? (
                          <Box sx={{ display: "grid", gap: 1, mt: 1 }}>
                            <Typography variant="caption" display="block">
                              <strong>Team:</strong> {job.team?.name}
                            </Typography>
                            <Typography variant="caption" display="block">
                              <strong>Vehicle:</strong> {job.vehicle?.type}
                            </Typography>
                            <Button
                              variant="contained"
                              size="small"
                              onClick={() => completeReportAssignment(report)}
                            >
                              Mark Operation Success
                            </Button>
                          </Box>
                        ) : (
                          <Button
                            variant="contained"
                            size="small"
                            onClick={() => openAssignDialog(report)}
                          >
                            Create Operation
                          </Button>
                        )}
                      </Box>
                    </Popup>
                  </Marker>
                );
              })}
            </LayerGroup>
          )}

          {/* Rescue Team Markers */}
          {showRescueTeams && (
            <LayerGroup>
              {rescueTeams.map((team, idx) => (
                <Marker
                  key={`team-${idx}`}
                  position={[
                    team.lat || team.latitude || 14.5995,
                    team.lng || team.longitude || 120.9842,
                  ]}
                  icon={rescueIcon}
                >
                  <Popup>
                    <Box sx={{ minWidth: 200 }}>
                      <Typography
                        variant="subtitle2"
                        sx={{ fontWeight: "bold" }}
                      >
                        🚨 Rescue Team
                      </Typography>
                      <Typography variant="caption" display="block">
                        <strong>Team:</strong> {team.name}
                      </Typography>
                      <Typography variant="caption" display="block">
                        <strong>Status:</strong>{" "}
                        <Chip
                          label={team.status || "Active"}
                          size="small"
                          color={
                            team.status === "Active" || team.status === "Ready"
                              ? "success"
                              : team.status === "Deployed"
                                ? "warning"
                                : "default"
                          }
                          sx={{ ml: 0.5 }}
                        />
                      </Typography>
                      <Typography variant="caption" display="block">
                        <strong>Contact:</strong> {team.contact_number || "N/A"}
                      </Typography>
                    </Box>
                  </Popup>
                </Marker>
              ))}
            </LayerGroup>
          )}

          {/* Vehicle Markers */}
          {showVehicles && (
            <LayerGroup>
              {vehicles.map((vehicle, idx) => (
                <Marker
                  key={`vehicle-${idx}`}
                  position={[vehicle.lat || 14.5995, vehicle.lng || 120.9842]}
                  icon={vehicleIcon}
                >
                  <Popup>
                    <Box sx={{ minWidth: 200 }}>
                      <Typography
                        variant="subtitle2"
                        sx={{ fontWeight: "bold" }}
                      >
                        🚗 Vehicle
                      </Typography>
                      <Typography variant="caption" display="block">
                        <strong>Type:</strong> {vehicle.type}
                      </Typography>
                      <Typography variant="caption" display="block">
                        <strong>Status:</strong>{" "}
                        <Chip
                          label={vehicle.status || "Available"}
                          size="small"
                          color={
                            (vehicle.status || "").toString().toLowerCase() ===
                            "available"
                              ? "success"
                              : (vehicle.status || "")
                                    .toString()
                                    .toLowerCase() === "maintenance"
                                ? "warning"
                                : "error"
                          }
                          sx={{ ml: 0.5 }}
                        />
                      </Typography>
                      <Typography variant="caption" display="block">
                        <strong>Location:</strong> {vehicle.location || "N/A"}
                      </Typography>
                    </Box>
                  </Popup>
                </Marker>
              ))}
            </LayerGroup>
          )}

          {/* High-Risk Area Circles */}
          {showRiskAreas && (
            <LayerGroup>
              {highRiskAreas.map((area, idx) => (
                <Circle
                  key={`risk-${idx}`}
                  center={[area.lat, area.lng]}
                  radius={500}
                  pathOptions={{
                    color: "#FF6B00",
                    weight: 2,
                    opacity: 0.6,
                    fillColor: "#FF6B00",
                    fillOpacity: 0.2,
                  }}
                >
                  <Popup>
                    <Box>
                      <Typography
                        variant="subtitle2"
                        sx={{ fontWeight: "bold" }}
                      >
                        ⚠️ High-Risk Area
                      </Typography>
                      <Typography variant="caption" display="block">
                        <strong>Report Count:</strong> {area.count}
                      </Typography>
                      <Typography variant="caption" display="block">
                        <strong>Coordinates:</strong> {area.lat.toFixed(4)},{" "}
                        {area.lng.toFixed(4)}
                      </Typography>
                    </Box>
                  </Popup>
                </Circle>
              ))}
            </LayerGroup>
          )}
        </MapContainer>
      </Paper>

      {/* Assignment Dialog */}
      <Dialog
        open={assignDialogOpen}
        onClose={closeAssignDialog}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Create Rescue Operation</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "grid", gap: 2, mt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>Rescue Team</InputLabel>
              <Select
                name="teamId"
                value={assignForm.teamId}
                label="Rescue Team"
                onChange={updateAssignField}
              >
                {availableTeams.map((team) => (
                  <MenuItem key={team._id} value={team._id}>
                    {team.name} ({team.status})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Vehicle</InputLabel>
              <Select
                name="vehicleId"
                value={assignForm.vehicleId}
                label="Vehicle"
                onChange={updateAssignField}
              >
                {availableVehicles.map((vehicle) => (
                  <MenuItem key={vehicle._id} value={vehicle._id}>
                    {vehicle.type} - {vehicle.location || "Unknown"}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Typography variant="body2" color="text.secondary">
              This will create an operation and dispatch the team and vehicle to the
              incident location.
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeAssignDialog}>Cancel</Button>
          <Button
            variant="contained"
            onClick={assignReport}
            disabled={!assignForm.teamId || !assignForm.vehicleId}
          >
            Create Operation
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={notification.open}
        autoHideDuration={5000}
        onClose={() => setNotification((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setNotification((prev) => ({ ...prev, open: false }))}
          severity={notification.severity}
          sx={{ width: "100%" }}
        >
          {notification.message}
        </Alert>
      </Snackbar>

      {/* Active Operations Section */}
      <Paper sx={{ p: 2, mt: 2 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Active Operations
        </Typography>
        {operations.filter((op) => op.status === "Active").length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No active operations
          </Typography>
        ) : (
          <Grid container spacing={2}>
            {operations
              .filter((op) => op.status === "Active")
              .map((operation) => (
                <Grid item xs={12} sm={6} md={4} key={operation._id}>
                  <Card>
                    <CardContent>
                      <Typography variant="subtitle2" sx={{ fontWeight: "bold" }}>
                        {operation.name}
                      </Typography>
                      <Typography variant="caption" display="block">
                        <strong>Team:</strong> {operation.assignedTeam}
                      </Typography>
                      <Typography variant="caption" display="block">
                        <strong>Location:</strong> {operation.location}
                      </Typography>
                      <Typography variant="caption" display="block">
                        <strong>Status:</strong>{" "}
                        <Chip
                          label={operation.status}
                          size="small"
                          color="warning"
                        />
                      </Typography>
                      <Button
                        variant="contained"
                        size="small"
                        color="success"
                        onClick={() => completeOperation(operation._id)}
                        sx={{ mt: 1 }}
                      >
                        Mark as Completed
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
          </Grid>
        )}
      </Paper>
    </Box>
  );
};

export default LiveMapOperations;