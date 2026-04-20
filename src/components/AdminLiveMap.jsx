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
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { io } from "socket.io-client";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PersonIcon from "@mui/icons-material/Person";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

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

const reportIcon = createCustomIcon("#2196F3", "📍"); // Blue for reports
const rescueIcon = createCustomIcon("#F44336", "🚨"); // Red for rescue teams
const highRiskIcon = createCustomIcon("#FF6B00", "⚠️"); // Orange for high-risk areas
const assignedReportIcon = createCustomIcon("#FFC107", "🚑"); // Yellow for assigned reports
const vehicleIcon = createCustomIcon("#4CAF50", "🚗"); // Green for vehicles

const AdminLiveMap = () => {
  const [reports, setReports] = useState([]);
  const [rescueTeams, setRescueTeams] = useState([]);
  const [highRiskAreas, setHighRiskAreas] = useState([]);
  const [showReports, setShowReports] = useState(true);
  const [showRescueTeams, setShowRescueTeams] = useState(true);
  const [showRiskAreas, setShowRiskAreas] = useState(true);
  const [showVehicles, setShowVehicles] = useState(true);
  const [mapCenter, setMapCenter] = useState([14.5995, 120.9842]); // Default to Philippines (Manila)
  const [socket, setSocket] = useState(null);
  const [stats, setStats] = useState({
    activeReports: 0,
    activeTeams: 0,
    alertLevel: "Green",
  });
  const [vehicles, setVehicles] = useState([]);
  const [newVehicle, setNewVehicle] = useState({
    type: "",
    status: "Available",
    location: "",
    equipment: "",
    lastMaintenance: "",
  });
  const [assignedJobs, setAssignedJobs] = useState({});
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [assignForm, setAssignForm] = useState({ teamId: "", vehicleId: "" });
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const [reportHistory, setReportHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  // Initialize Socket.IO
  useEffect(() => {
    const newSocket = io(base_api, {
      reconnection: true,
      reconnectionDelay: 1000,
    });

    newSocket.on("connect", () => {
      console.log("Admin Live Map connected to Socket.IO");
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
    const interval = setInterval(fetchData, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  // Fetch reports and rescue teams
  const fetchData = async () => {
    try {
      const [reportsRes, teamsRes, vehiclesRes, historyRes] = await Promise.all(
        [
          axios.get(`${base_api}/api/reports`),
          axios.get(`${base_api}/api/rescue-teams`),
          axios.get(`${base_api}/api/vehicles`),
          axios.get(`${base_api}/api/reports/history`),
        ],
      );

      const reportsData = reportsRes.data || [];
      const teamsData = teamsRes.data || [];
      const vehiclesData = vehiclesRes.data || [];

      // Process reports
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

      // Process rescue teams - ensure they have valid lat/lng
      const validTeams = teamsData
        .filter(
          (t) =>
            (t.lat != null && t.lng != null) ||
            (t.latitude != null && t.longitude != null),
        )
        .map((t) => ({
          ...t,
          lat: t.lat || t.latitude,
          lng: t.lng || t.longitude,
        }));
      setRescueTeams(validTeams);

      // Process vehicles - ensure they have valid lat/lng
      const validVehicles = vehiclesData.filter(
        (v) => v.lat != null && v.lng != null,
      );
      setVehicles(validVehicles);

      // Update stats
      const activeVehicles = validVehicles.filter(
        (v) => (v.status || "").toString().toLowerCase() === "available",
      ).length;
      const maintenanceVehicles = validVehicles.filter(
        (v) => (v.status || "").toString().toLowerCase() === "maintenance",
      ).length;
      setStats({
        activeReports: validReports.length,
        activeTeams: validTeams.length,
        totalVehicles: validVehicles.length,
        activeVehicles,
        maintenanceVehicles,
        alertLevel:
          validReports.length > 10
            ? "Red"
            : validReports.length > 5
              ? "Yellow"
              : "Green",
      });

      // Calculate high-risk areas (areas with multiple reports)
      const riskMap = {};
      validReports.forEach((r) => {
        const key = `${Math.round(r.lat * 100)},${Math.round(r.lng * 100)}`;
        riskMap[key] = (riskMap[key] || 0) + 1;
      });

      const risks = Object.entries(riskMap)
        .filter(([_, count]) => count > 2)
        .map(([key, count]) => {
          const [lat, lng] = key.split(",").map((v) => Number(v) / 100);
          return { lat, lng, count };
        });

      setHighRiskAreas(risks);

      // Set report history
      const historyData = historyRes.data || [];
      setReportHistory(historyData);
    } catch (err) {
      console.error("Failed to fetch map data:", err);
    }
  };

  // Add new vehicle
  const addVehicle = async () => {
    try {
      const response = await axios.post(`${base_api}/api/vehicles`, newVehicle);
      setVehicles((prev) => [...prev, response.data]);
      setNewVehicle({
        type: "",
        status: "Available",
        location: "",
        equipment: "",
        lastMaintenance: "",
      });
      // Refresh stats
      fetchData();
    } catch (err) {
      console.error("Failed to add vehicle:", err);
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
    return status === "ready" || status === "standby";
  });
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

      await axios.put(`${base_api}/api/rescue-teams/status`, {
        name: team?.name,
        status: "Deployed",
      });

      if (vehicle?._id) {
        await axios.put(`${base_api}/api/vehicles/${vehicle._id}`, {
          ...vehicle,
          status: "Deployed",
        });
      }

      setAssignedJobs((prev) => ({
        ...prev,
        [getReportKey(selectedReport)]: {
          reportId: getReportKey(selectedReport),
          team,
          vehicle,
          operationId: response.data._id,
          status: "On the way",
        },
      }));

      setNotification({
        open: true,
        message: "Rescue team and vehicle assigned. Team is on the way.",
        severity: "success",
      });
      closeAssignDialog();
      fetchData();
    } catch (err) {
      console.error("Failed to assign report:", err);
      setNotification({
        open: true,
        message: "Failed to assign rescue. Please try again.",
        severity: "error",
      });
    }
  };

  const abortReportAssignment = async (report) => {
    const key = getReportKey(report);
    const job = assignedJobs[key];
    if (!job) return;

    try {
      if (job.operationId) {
        await axios.put(
          `${base_api}/api/operations/${job.operationId}/status`,
          {
            status: "Aborted",
          },
        );
      }
      if (job.team?.name) {
        await axios.put(`${base_api}/api/rescue-teams/status`, {
          name: job.team.name,
          status: "Ready",
        });
      }
      if (job.vehicle?._id) {
        await axios.put(`${base_api}/api/vehicles/${job.vehicle._id}`, {
          ...job.vehicle,
          status: "Available",
        });
      }

      setAssignedJobs((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
      // Keep the report active for reassignment
      setNotification({
        open: true,
        message: "Operation aborted. Team and vehicle are now available.",
        severity: "warning",
      });
      fetchData();
    } catch (err) {
      console.error("Failed to abort operation:", err);
      setNotification({
        open: true,
        message: "Could not abort operation. Please try again.",
        severity: "error",
      });
    }
  };

  const completeReportAssignment = async (report) => {
    const key = getReportKey(report);
    const job = assignedJobs[key];
    if (!job) return;

    try {
      if (job.operationId) {
        await axios.put(
          `${base_api}/api/operations/${job.operationId}/status`,
          {
            status: "Completed",
          },
        );
      }
      // Update report status to Completed
      await axios.put(`${base_api}/api/reports/${report.id}/status`, {
        status: "Completed",
      });
      if (job.team?.name) {
        await axios.put(`${base_api}/api/rescue-teams/status`, {
          name: job.team.name,
          status: "Ready",
        });
      }
      if (job.vehicle?._id) {
        await axios.put(`${base_api}/api/vehicles/${job.vehicle._id}`, {
          ...job.vehicle,
          status: "Available",
        });
      }

      setAssignedJobs((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
      setReports((prev) => prev.filter((r) => getReportKey(r) !== key));
      setNotification({
        open: true,
        message:
          "Operation completed successfully. Team and vehicle are now available.",
        severity: "success",
      });
      fetchData();
    } catch (err) {
      console.error("Failed to complete operation:", err);
      setNotification({
        open: true,
        message: "Could not complete operation. Please try again.",
        severity: "error",
      });
    }
  };

  // Extract unique coordinates for bounds
  const getAllLocations = () => {
    const locs = [];
    if (showReports) {
      reports.forEach((r) => {
        if (r.lat && r.lng) locs.push([r.lat, r.lng]);
      });
    }
    if (showRescueTeams) {
      rescueTeams.forEach((t) => {
        if (t.lat && t.lng) locs.push([t.lat, t.lng]);
      });
    }
    return locs;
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
                <DirectionsCarIcon sx={{ color: "#4CAF50", fontSize: 28 }} />
                <Box>
                  <Typography color="textSecondary" variant="small">
                    Total Vehicles
                  </Typography>
                  <Typography variant="h6">
                    {stats.totalVehicles || 0}
                  </Typography>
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
      <Paper sx={{ overflow: "hidden", borderRadius: 2, height: 600 }}>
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
                            <Button
                              variant="outlined"
                              size="small"
                              color="error"
                              onClick={() => abortReportAssignment(report)}
                            >
                              Abort Operation
                            </Button>
                          </Box>
                        ) : (
                          <Button
                            variant="contained"
                            size="small"
                            onClick={() => openAssignDialog(report)}
                          >
                            Assign Rescue Team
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
                  position={[team.lat || 14.5995, team.lng || 120.9842]}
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
                        <strong>Contact:</strong> {team.contactInfo || "N/A"}
                      </Typography>
                      <Typography variant="caption" display="block">
                        <strong>Members:</strong> {team.members || "N/A"}
                      </Typography>
                      <Typography variant="caption" display="block">
                        <strong>Location:</strong>{" "}
                        {(team.lat || 14.5995).toFixed(4)},{" "}
                        {(team.lng || 120.9842).toFixed(4)}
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
                      <Typography variant="caption" display="block">
                        <strong>Equipment:</strong> {vehicle.equipment || "N/A"}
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

      <Dialog
        open={assignDialogOpen}
        onClose={closeAssignDialog}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Assign Rescue Team and Vehicle</DialogTitle>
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
              Assigning this report will mark the team and vehicle as deployed
              and show the victim marker as "Rescue On the Way".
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
            Assign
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

      {/* Successful Report History */}
      <Paper sx={{ mt: 2, p: 2, borderRadius: 2 }}>
        <Typography
          variant="h6"
          sx={{ mb: 2, fontWeight: "bold", color: "#1976d2" }}
        >
          ✅ Successful Report History
        </Typography>
        <TextField
          label="Search Reports"
          variant="outlined"
          size="small"
          fullWidth
          sx={{ mb: 2 }}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by reporter, location, or message..."
        />
        <TableContainer component={Paper} sx={{ maxHeight: 400 }}>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                <TableCell sx={{ fontWeight: "bold" }}>Reporter</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Urgency</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Help Types</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Location</TableCell>
                <TableCell sx={{ fontWeight: "bold", maxWidth: 200 }}>
                  Message
                </TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Date</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {reportHistory
                .filter((r) => r.status === "Completed")
                .filter(
                  (r) =>
                    searchTerm === "" ||
                    r.author
                      ?.toLowerCase()
                      .includes(searchTerm.toLowerCase()) ||
                    r.content
                      ?.toLowerCase()
                      .includes(searchTerm.toLowerCase()) ||
                    r.village
                      ?.toLowerCase()
                      .includes(searchTerm.toLowerCase()) ||
                    r.town?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    r.helpTypes?.some((type) =>
                      type.toLowerCase().includes(searchTerm.toLowerCase()),
                    ),
                )
                .map((report) => (
                  <TableRow key={report.id} hover>
                    <TableCell>{report.author || "Anonymous"}</TableCell>
                    <TableCell>
                      <Chip
                        label={report.category || "Medium"}
                        size="small"
                        color={
                          report.category === "High"
                            ? "error"
                            : report.category === "Low"
                              ? "success"
                              : "warning"
                        }
                      />
                    </TableCell>
                    <TableCell>
                      {report.helpTypes?.join(", ") || "Not specified"}
                    </TableCell>
                    <TableCell>
                      {report.village && report.town
                        ? `${report.village}, ${report.town}`
                        : "Unknown"}
                    </TableCell>
                    <TableCell sx={{ maxWidth: 200, wordWrap: "break-word" }}>
                      {report.content || "No message"}
                    </TableCell>
                    <TableCell>
                      {new Date(report.date).toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Vehicles Section */}
      <Accordion sx={{ mt: 2 }} defaultExpanded>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="h6">Vehicle Management</Typography>
        </AccordionSummary>
        <AccordionDetails>
          {/* Vehicle Dashboard */}
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={4}>
              <Card>
                <CardContent>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <DirectionsCarIcon
                      sx={{ color: "#4CAF50", fontSize: 28 }}
                    />
                    <Box>
                      <Typography color="textSecondary" variant="small">
                        Active Vehicles
                      </Typography>
                      <Typography variant="h6">
                        {stats.activeVehicles || 0}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Card>
                <CardContent>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <DirectionsCarIcon
                      sx={{ color: "#FFC107", fontSize: 28 }}
                    />
                    <Box>
                      <Typography color="textSecondary" variant="small">
                        In Maintenance
                      </Typography>
                      <Typography variant="h6">
                        {stats.maintenanceVehicles || 0}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Card>
                <CardContent>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <DirectionsCarIcon
                      sx={{ color: "#9E9E9E", fontSize: 28 }}
                    />
                    <Box>
                      <Typography color="textSecondary" variant="small">
                        Total Vehicles
                      </Typography>
                      <Typography variant="h6">
                        {stats.totalVehicles || 0}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Add Vehicle Form */}
          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Add New Vehicle
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Vehicle Type"
                  value={newVehicle.type}
                  onChange={(e) =>
                    setNewVehicle({ ...newVehicle, type: e.target.value })
                  }
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={newVehicle.status}
                    onChange={(e) =>
                      setNewVehicle({ ...newVehicle, status: e.target.value })
                    }
                  >
                    <MenuItem value="Available">Available</MenuItem>
                    <MenuItem value="Maintenance">Maintenance</MenuItem>
                    <MenuItem value="Out of Service">Out of Service</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Location"
                  value={newVehicle.location}
                  onChange={(e) =>
                    setNewVehicle({ ...newVehicle, location: e.target.value })
                  }
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Equipment"
                  value={newVehicle.equipment}
                  onChange={(e) =>
                    setNewVehicle({ ...newVehicle, equipment: e.target.value })
                  }
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="date"
                  label="Last Maintenance"
                  value={newVehicle.lastMaintenance}
                  onChange={(e) =>
                    setNewVehicle({
                      ...newVehicle,
                      lastMaintenance: e.target.value,
                    })
                  }
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={addVehicle}
                  disabled={!newVehicle.type || !newVehicle.location}
                >
                  Add Vehicle
                </Button>
              </Grid>
            </Grid>
          </Paper>

          {/* Vehicles List */}
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Vehicle List
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Type</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Location</TableCell>
                    <TableCell>Equipment</TableCell>
                    <TableCell>Last Maintenance</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {vehicles.map((vehicle, idx) => (
                    <TableRow key={idx}>
                      <TableCell>{vehicle.type}</TableCell>
                      <TableCell>
                        <Chip
                          label={vehicle.status}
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
                          size="small"
                        />
                      </TableCell>
                      <TableCell>{vehicle.location}</TableCell>
                      <TableCell>{vehicle.equipment}</TableCell>
                      <TableCell>
                        {vehicle.lastMaintenance
                          ? new Date(
                              vehicle.lastMaintenance,
                            ).toLocaleDateString()
                          : "N/A"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </AccordionDetails>
      </Accordion>

      {/* Legend */}
      <Paper sx={{ p: 2, mt: 2, backgroundColor: "#f9f9f9" }}>
        <Typography variant="subtitle2" sx={{ fontWeight: "bold", mb: 1 }}>
          Legend
        </Typography>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box
              sx={{
                width: 20,
                height: 20,
                borderRadius: "50%",
                backgroundColor: "#2196F3",
              }}
            />
            <Typography variant="caption">
              Report Locations - Citizens reporting incidents
            </Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box
              sx={{
                width: 20,
                height: 20,
                borderRadius: "50%",
                backgroundColor: "#F44336",
              }}
            />
            <Typography variant="caption">
              Rescue Teams - Active rescue and relief teams
            </Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box
              sx={{
                width: 20,
                height: 20,
                borderRadius: "50%",
                backgroundColor: "#FF6B00",
                opacity: 0.6,
              }}
            />
            <Typography variant="caption">
              High-Risk Areas - Zones with multiple reports
            </Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box
              sx={{
                width: 20,
                height: 20,
                borderRadius: "50%",
                backgroundColor: "#4CAF50",
              }}
            />
            <Typography variant="caption">
              Vehicles - Available rescue vehicles
            </Typography>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default AdminLiveMap;
