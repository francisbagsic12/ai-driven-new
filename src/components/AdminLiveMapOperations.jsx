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

const AdminLiveMapOperations = () => {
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
      console.log("Admin Live Map Operations connected to Socket.IO");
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
      const [reportsRes, teamsRes, vehiclesRes, operationsRes] =
        await Promise.all([
          axios.get(`${base_api}/api/reports`),
          axios.get(`${base_api}/api/rescue-teams`),
          axios.get(`${base_api}/api/vehicles`),
          axios.get(`${base_api}/api/operations`),
        ]);

      const reportsData = reportsRes.data || [];
      const teamsData = teamsRes.data || [];
      const vehiclesData = vehiclesRes.data || [];
      const operationsData = operationsRes.data || [];

      console.log("Raw API responses:");
      console.log("Reports:", reportsData.length, "items");
      console.log("Teams:", teamsData.length, "items, sample:", teamsData[0]);
      console.log(
        "Vehicles:",
        vehiclesData.length,
        "items, sample:",
        vehiclesData[0],
      );
      console.log("Operations:", operationsData.length, "items");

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
      console.log(
        "Valid teams after filtering:",
        validTeams.length,
        "out of",
        teamsData.length,
      );
      setRescueTeams(validTeams);

      // Process vehicles - ensure they have valid lat/lng
      const validVehicles = vehiclesData.filter(
        (v) => v.lat != null && v.lng != null,
      );
      console.log(
        "Valid vehicles after filtering:",
        validVehicles.length,
        "out of",
        vehiclesData.length,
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

      // Process active operations
      const activeOperations = operationsData.filter(
        (op) => op.status === "Active",
      );
      const reconstructedJobs = {};
      activeOperations.forEach((op) => {
        const team = validTeams.find((t) => t.name === op.assignedTeam);
        const vehicle = validVehicles.find(
          (v) => v.type === op.assignedVehicle,
        );
        if (op.reportId) {
          reconstructedJobs[op.reportId] = {
            reportId: op.reportId,
            team,
            vehicle,
            operationId: op._id,
            status: "On the way",
          };
        }
      });
      setAssignedJobs(reconstructedJobs);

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
        message: "Operation completed and report cleared.",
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
        const lat = t.lat || 14.5995;
        const lng = t.lng || 120.9842;
        if (
          typeof lat === "number" &&
          typeof lng === "number" &&
          !isNaN(lat) &&
          !isNaN(lng)
        ) {
          locs.push([lat, lng]);
        }
      });
    }
    if (showVehicles) {
      vehicles.forEach((v) => {
        const lat = v.lat || 14.5995;
        const lng = v.lng || 120.9842;
        if (
          typeof lat === "number" &&
          typeof lng === "number" &&
          !isNaN(lat) &&
          !isNaN(lng)
        ) {
          locs.push([lat, lng]);
        }
      });
    }
    return locs;
  };

  const allLocations = getAllLocations();
  const bounds =
    allLocations.length > 0
      ? L.latLngBounds(allLocations)
      : L.latLngBounds([
          [14.5, 120.9],
          [14.7, 121.1],
        ]);

  return (
    <Box sx={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Header Stats */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={3}>
            <Card>
              <CardContent>
                <Typography variant="h6" color="primary">
                  {stats.activeReports}
                </Typography>
                <Typography variant="body2">Active Reports</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Card>
              <CardContent>
                <Typography variant="h6" color="secondary">
                  {stats.activeTeams}
                </Typography>
                <Typography variant="body2">Active Teams</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Card>
              <CardContent>
                <Typography variant="h6" color="success.main">
                  {stats.activeVehicles}
                </Typography>
                <Typography variant="body2">Available Vehicles</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Card>
              <CardContent>
                <Typography variant="h6" color="warning.main">
                  {stats.maintenanceVehicles}
                </Typography>
                <Typography variant="body2">In Maintenance</Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Paper>

      <Box sx={{ display: "flex", flexGrow: 1 }}>
        {/* Map Section */}
        <Box sx={{ flex: 1, mr: 2 }}>
          <Paper sx={{ height: "100%", p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Live Operations Map
            </Typography>

            {/* Map Controls */}
            <Box sx={{ mb: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={showReports}
                    onChange={(e) => setShowReports(e.target.checked)}
                  />
                }
                label="Reports"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={showRescueTeams}
                    onChange={(e) => setShowRescueTeams(e.target.checked)}
                  />
                }
                label="Rescue Teams"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={showVehicles}
                    onChange={(e) => setShowVehicles(e.target.checked)}
                  />
                }
                label="Vehicles"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={showRiskAreas}
                    onChange={(e) => setShowRiskAreas(e.target.checked)}
                  />
                }
                label="High Risk Areas"
              />
            </Box>

            {/* Map */}
            <Box sx={{ height: "calc(100% - 120px)" }}>
              <MapContainer
                center={mapCenter}
                zoom={13}
                style={{ height: "100%", width: "100%" }}
                bounds={bounds}
                boundsOptions={{ padding: [20, 20] }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />

                {/* Reports Layer */}
                {showReports && (
                  <LayerGroup>
                    {reports.map((report) => {
                      const key = getReportKey(report);
                      const isAssigned = assignedJobs[key];
                      return (
                        <Marker
                          key={key}
                          position={[report.lat, report.lng]}
                          icon={isAssigned ? assignedReportIcon : reportIcon}
                        >
                          <Popup>
                            <div>
                              <h4>
                                {isAssigned
                                  ? "🚑 Assigned Report"
                                  : "📍 Report"}
                              </h4>
                              <p>
                                <strong>Reporter:</strong>{" "}
                                {report.reporterName || "Anonymous"}
                              </p>
                              <p>
                                <strong>Type:</strong> {report.incidentType}
                              </p>
                              <p>
                                <strong>Description:</strong>{" "}
                                {report.description}
                              </p>
                              <p>
                                <strong>Time:</strong>{" "}
                                {new Date(report.timestamp).toLocaleString()}
                              </p>
                              {isAssigned && (
                                <div>
                                  <p>
                                    <strong>Status:</strong> {isAssigned.status}
                                  </p>
                                  <p>
                                    <strong>Team:</strong>{" "}
                                    {isAssigned.team?.name}
                                  </p>
                                  <p>
                                    <strong>Vehicle:</strong>{" "}
                                    {isAssigned.vehicle?.type}
                                  </p>
                                  <Button
                                    variant="contained"
                                    color="success"
                                    size="small"
                                    onClick={() =>
                                      completeReportAssignment(report)
                                    }
                                    sx={{ mt: 1 }}
                                  >
                                    Mark as Completed
                                  </Button>
                                  <Button
                                    variant="outlined"
                                    color="error"
                                    size="small"
                                    onClick={() =>
                                      abortReportAssignment(report)
                                    }
                                    sx={{ mt: 1, ml: 1 }}
                                  >
                                    Abort Operation
                                  </Button>
                                </div>
                              )}
                              {!isAssigned && (
                                <Button
                                  variant="contained"
                                  size="small"
                                  onClick={() => openAssignDialog(report)}
                                  sx={{ mt: 1 }}
                                >
                                  Assign Rescue
                                </Button>
                              )}
                            </div>
                          </Popup>
                        </Marker>
                      );
                    })}
                  </LayerGroup>
                )}

                {/* Rescue Teams Layer */}
                {showRescueTeams && (
                  <LayerGroup>
                    {rescueTeams.map((team) => {
                      // Additional safety check
                      const lat = team.lat || 14.5995;
                      const lng = team.lng || 120.9842;
                      if (
                        typeof lat !== "number" ||
                        typeof lng !== "number" ||
                        isNaN(lat) ||
                        isNaN(lng)
                      ) {
                        return null;
                      }
                      return (
                        <Marker
                          key={team._id}
                          position={[lat, lng]}
                          icon={rescueIcon}
                        >
                          <Popup>
                            <div>
                              <h4>🚨 {team.name}</h4>
                              <p>
                                <strong>Status:</strong>{" "}
                                <Chip
                                  label={team.status || "Unknown"}
                                  color={
                                    team.status === "Ready"
                                      ? "success"
                                      : team.status === "Deployed"
                                        ? "warning"
                                        : "default"
                                  }
                                  size="small"
                                />
                              </p>
                              <p>
                                <strong>Members:</strong> {team.members || 0}
                              </p>
                              <p>
                                <strong>Equipment:</strong>{" "}
                                {team.equipment || "None"}
                              </p>
                            </div>
                          </Popup>
                        </Marker>
                      );
                    })}
                  </LayerGroup>
                )}

                {/* Vehicles Layer */}
                {showVehicles && (
                  <LayerGroup>
                    {vehicles.map((vehicle) => {
                      // Additional safety check
                      const lat = vehicle.lat || 14.5995;
                      const lng = vehicle.lng || 120.9842;
                      if (
                        typeof lat !== "number" ||
                        typeof lng !== "number" ||
                        isNaN(lat) ||
                        isNaN(lng)
                      ) {
                        return null;
                      }
                      return (
                        <Marker
                          key={vehicle._id}
                          position={[lat, lng]}
                          icon={vehicleIcon}
                        >
                          <Popup>
                            <div>
                              <h4>🚗 {vehicle.type}</h4>
                              <p>
                                <strong>Status:</strong>{" "}
                                <Chip
                                  label={vehicle.status || "Unknown"}
                                  color={
                                    vehicle.status === "Available"
                                      ? "success"
                                      : vehicle.status === "Deployed"
                                        ? "warning"
                                        : "error"
                                  }
                                  size="small"
                                />
                              </p>
                              <p>
                                <strong>Equipment:</strong> {vehicle.equipment}
                              </p>
                              <p>
                                <strong>Last Maintenance:</strong>{" "}
                                {vehicle.lastMaintenance}
                              </p>
                            </div>
                          </Popup>
                        </Marker>
                      );
                    })}
                  </LayerGroup>
                )}

                {/* High Risk Areas */}
                {showRiskAreas && (
                  <LayerGroup>
                    {highRiskAreas.map((area, index) => (
                      <Circle
                        key={index}
                        center={[area.lat, area.lng]}
                        radius={500}
                        pathOptions={{
                          color: "#FF6B00",
                          fillColor: "#FF6B00",
                          fillOpacity: 0.2,
                        }}
                      >
                        <Popup>
                          <div>
                            <h4>⚠️ High Risk Area</h4>
                            <p>
                              <strong>Reports:</strong> {area.count}
                            </p>
                            <p>Multiple incidents reported in this area.</p>
                          </div>
                        </Popup>
                      </Circle>
                    ))}
                  </LayerGroup>
                )}
              </MapContainer>
            </Box>
          </Paper>
        </Box>

        {/* Active Operations Panel */}
        <Box sx={{ width: 400 }}>
          <Paper sx={{ height: "100%", p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Active Operations
            </Typography>

            <TableContainer sx={{ maxHeight: "calc(100% - 60px)" }}>
              <Table stickyHeader size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Report</TableCell>
                    <TableCell>Team</TableCell>
                    <TableCell>Vehicle</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {Object.values(assignedJobs).map((job) => (
                    <TableRow key={job.reportId}>
                      <TableCell>{job.reportId.substring(0, 8)}...</TableCell>
                      <TableCell>{job.team?.name}</TableCell>
                      <TableCell>{job.vehicle?.type}</TableCell>
                      <TableCell>
                        <Chip
                          label={job.status}
                          color={
                            job.status === "On the way" ? "warning" : "success"
                          }
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outlined"
                          size="small"
                          color="success"
                          onClick={() =>
                            completeReportAssignment(
                              reports.find(
                                (r) => getReportKey(r) === job.reportId,
                              ),
                            )
                          }
                        >
                          Complete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {Object.keys(assignedJobs).length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} align="center">
                        No active operations
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Box>
      </Box>

      {/* Assignment Dialog */}
      <Dialog
        open={assignDialogOpen}
        onClose={closeAssignDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Assign Rescue Team & Vehicle</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Assign available rescue team and vehicle to this incident.
            </Typography>

            <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel>Select Rescue Team</InputLabel>
              <Select
                name="teamId"
                value={assignForm.teamId}
                onChange={updateAssignField}
                label="Select Rescue Team"
              >
                {availableTeams.map((team) => (
                  <MenuItem key={team._id} value={team._id}>
                    {team.name} - {team.members} members
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel>Select Vehicle</InputLabel>
              <Select
                name="vehicleId"
                value={assignForm.vehicleId}
                onChange={updateAssignField}
                label="Select Vehicle"
              >
                {availableVehicles.map((vehicle) => (
                  <MenuItem key={vehicle._id} value={vehicle._id}>
                    {vehicle.type} - {vehicle.equipment}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeAssignDialog}>Cancel</Button>
          <Button
            onClick={assignReport}
            variant="contained"
            disabled={!assignForm.teamId || !assignForm.vehicleId}
          >
            Assign & Deploy
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notification Snackbar */}
      <Snackbar
        open={notification.open}
        autoHideDuration={6000}
        onClose={() => setNotification({ ...notification, open: false })}
      >
        <Alert
          onClose={() => setNotification({ ...notification, open: false })}
          severity={notification.severity}
          sx={{ width: "100%" }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AdminLiveMapOperations;
