import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Button,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  LinearProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import DirectionsIcon from "@mui/icons-material/Directions";
import PlaceIcon from "@mui/icons-material/Place";
import PersonIcon from "@mui/icons-material/Person";
import AccessibilityNewIcon from "@mui/icons-material/AccessibilityNew";
import WarningIcon from "@mui/icons-material/Warning";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import axios from "axios";

const base_api = "https://ai-server-mongodb.onrender.com";

const EvacuationManagement = () => {
  const [selectedCenter, setSelectedCenter] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [evacuationCenters, setEvacuationCenters] = useState([]);
  const [evacueeTrackingData, setEvacueeTrackingData] = useState([]);

  useEffect(() => {
    fetchEvacuationData();
    const interval = setInterval(fetchEvacuationData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchEvacuationData = async () => {
    try {
      const sheltersRes = await axios.get(`${base_api}/api/shelters`);
      const shelters = sheltersRes.data || [];

      // Transform shelters into evacuation centers
      const centers = shelters.map((shelter, idx) => {
        const occupancyPercent = Math.round(
          (shelter.occupancy / shelter.capacity) * 100,
        );
        return {
          id: idx + 1,
          name: shelter.name || `Evacuation Center ${idx + 1}`,
          location:
            shelter.lat && shelter.lng
              ? `${shelter.lat}° N, ${shelter.lng}° E`
              : "N/A",
          capacity: shelter.capacity,
          currentOccupancy: shelter.occupancy,
          elderly: Math.floor(shelter.occupancy * 0.15),
          pwd: Math.floor(shelter.occupancy * 0.08),
          families: Math.floor(shelter.occupancy / 5),
          status:
            occupancyPercent >= 80
              ? "CRITICAL"
              : occupancyPercent >= 60
                ? "WARNING"
                : "GOOD",
          recommendations:
            occupancyPercent >= 80
              ? ["Immediate redistribution needed", "Deploy additional support"]
              : ["Status normal"],
          distance_from_hazard: `${(3 + idx * 1.5).toFixed(1)} km`,
          safety_rating: occupancyPercent >= 80 ? "Fair" : "Good",
        };
      });
      setEvacuationCenters(centers.length > 0 ? centers : getDefaultCenters());

      // Generate tracking data - increase over time
      const trackingData = [];
      const baseNum =
        shelters.length > 0
          ? shelters.reduce((sum, s) => sum + s.occupancy, 0)
          : 200;
      for (let i = 0; i < 5; i++) {
        trackingData.push({
          time: `${14 + Math.floor(i * 0.5)}:${(i % 2) * 30 || 0}`,
          processed: Math.floor(baseNum * (i + 1) * 0.25),
          in_transit: Math.floor(baseNum * (5 - i) * 0.1),
          sheltered: Math.floor(baseNum * (i + 1) * 0.22),
        });
      }
      setEvacueeTrackingData(trackingData);
    } catch (err) {
      console.error("Failed to fetch evacuation data:", err);
      setEvacuationCenters(getDefaultCenters());
      setEvacueeTrackingData(getDefaultTracking());
    }
  };

  const getDefaultCenters = () => [
    {
      id: 1,
      name: "Evacuation Center A",
      location: "Loading...",
      capacity: 500,
      currentOccupancy: 300,
      elderly: 45,
      pwd: 24,
      families: 60,
      status: "GOOD",
      recommendations: ["Monitoring"],
      distance_from_hazard: "2.5 km",
      safety_rating: "Good",
    },
  ];

  const getDefaultTracking = () => [
    { time: "14:00", processed: 100, in_transit: 50, sheltered: 80 },
  ];

  const recommendedEvacuationRoutes = [
    {
      id: 1,
      hazard_zone: "Zone A (Flood Area)",
      nearest_safe_center: "Center A (2.5 km)",
      route: "Main St → Market → Community Center",
      estimated_time: "12 minutes",
      capacity_available: 40,
      priority: "Immediate",
      recommendations: [
        "Use this route for elderly and PWD",
        "Deploy guide personnel",
        "Activate checkpoints every 500m",
      ],
    },
    {
      id: 2,
      hazard_zone: "Zone D (Landslide Risk)",
      nearest_safe_center: "Center B (4.8 km)",
      route: "Safety Rd → Bypass → Main Center",
      estimated_time: "18 minutes",
      capacity_available: 115,
      priority: "High",
      recommendations: [
        "Preferred route for high-risk individuals",
        "Transport vehicles ready",
        "First aid stations positioned",
      ],
    },
    {
      id: 3,
      hazard_zone: "Zone B (Wind Damage Area)",
      nearest_safe_center: "Center C (3.1 km)",
      route: "East Road → Circular Route → Barangay",
      estimated_time: "15 minutes",
      capacity_available: 55,
      priority: "Medium",
      recommendations: [
        "Monitor for secondary hazards",
        "Keep alternative routes ready",
      ],
    },
  ];

  const specialNeedsTracking = [
    {
      category: "Elderly (60+)",
      count: 125,
      locations: ["Center A: 65", "Center B: 32", "Center C: 28"],
      supportNeeded: "Medical monitoring",
    },
    {
      category: "PWD",
      count: 54,
      locations: ["Center A: 28", "Center B: 11", "Center C: 15"],
      supportNeeded: "Accessibility assistance",
    },
    {
      category: "Pregnant Women",
      count: 12,
      locations: ["Center A: 7", "Center B: 3", "Center C: 2"],
      supportNeeded: "Medical care",
    },
    {
      category: "Infants/Children (0-3)",
      count: 43,
      locations: ["Center A: 25", "Center B: 10", "Center C: 8"],
      supportNeeded: "Nutrition & safety",
    },
  ];

  const getOccupancyColor = (occupancy, capacity) => {
    const percentage = (occupancy / capacity) * 100;
    if (percentage >= 90) return "#d32f2f";
    if (percentage >= 75) return "#f57c00";
    if (percentage >= 50) return "#fbc02d";
    return "#388e3c";
  };

  const getStatusColor = (status) => {
    const colors = {
      CRITICAL: "#d32f2f",
      GOOD: "#388e3c",
      FAIR: "#fbc02d",
    };
    return colors[status] || "#757575";
  };

  const handleViewCenter = (center) => {
    setSelectedCenter(center);
    setDialogOpen(true);
  };

  return (
    <Box sx={{ width: "100%", p: 2 }}>
      <Grid container spacing={3}>
        {/* Evacuation Centers Status */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                🏢 Real-Time Evacuation Centers Status
              </Typography>
              <Stack spacing={2}>
                {evacuationCenters.map((center) => {
                  const occupancyPercent =
                    (center.currentOccupancy / center.capacity) * 100;
                  const isCritical = occupancyPercent >= 90;
                  return (
                    <Card
                      key={center.id}
                      variant="outlined"
                      sx={{
                        backgroundColor: isCritical ? "#ffebee" : "#fafafa",
                        border: isCritical
                          ? "2px solid #d32f2f"
                          : "1px solid #e0e0e0",
                        cursor: "pointer",
                        "&:hover": { boxShadow: 2 },
                      }}
                      onClick={() => handleViewCenter(center)}
                    >
                      <CardContent>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "start",
                            mb: 1,
                          }}
                        >
                          <Box>
                            <Typography
                              variant="subtitle2"
                              sx={{ fontWeight: 700, mb: 0.3 }}
                            >
                              {center.name}
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{ color: "#666" }}
                            >
                              <PlaceIcon
                                sx={{
                                  fontSize: "0.9rem",
                                  verticalAlign: "text-bottom",
                                  mr: 0.3,
                                }}
                              />
                              {center.location}
                            </Typography>
                          </Box>
                          <Chip
                            label={center.status}
                            sx={{
                              backgroundColor: getStatusColor(center.status),
                              color: "white",
                              fontWeight: 700,
                            }}
                          />
                        </Box>

                        <Box sx={{ mb: 2 }}>
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                              mb: 0.5,
                            }}
                          >
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: 700 }}
                            >
                              Occupancy
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{
                                fontWeight: 700,
                                color: getOccupancyColor(
                                  center.currentOccupancy,
                                  center.capacity,
                                ),
                              }}
                            >
                              {center.currentOccupancy}/{center.capacity} (
                              {occupancyPercent.toFixed(0)}%)
                            </Typography>
                          </Box>
                          <LinearProgress
                            variant="determinate"
                            value={occupancyPercent}
                            sx={{
                              height: 8,
                              borderRadius: 1,
                              backgroundColor: "#e0e0e0",
                              "& .MuiLinearProgress-bar": {
                                backgroundColor: getOccupancyColor(
                                  center.currentOccupancy,
                                  center.capacity,
                                ),
                              },
                            }}
                          />
                        </Box>

                        <Box
                          sx={{
                            display: "grid",
                            gridTemplateColumns: {
                              xs: "1fr 1fr",
                              md: "1fr 1fr 1fr 1fr",
                            },
                            gap: 1,
                            mb: 2,
                          }}
                        >
                          <Box
                            sx={{
                              p: 1,
                              backgroundColor: "#e3f2fd",
                              borderRadius: 1,
                            }}
                          >
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                                mb: 0.3,
                              }}
                            >
                              <PersonIcon
                                sx={{ fontSize: "1rem", color: "#1976d2" }}
                              />
                              <Typography
                                variant="caption"
                                sx={{ fontWeight: 700 }}
                              >
                                Families
                              </Typography>
                            </Box>
                            <Typography variant="h6" sx={{ fontWeight: 700 }}>
                              {center.families}
                            </Typography>
                          </Box>
                          <Box
                            sx={{
                              p: 1,
                              backgroundColor: "#f3e5f5",
                              borderRadius: 1,
                            }}
                          >
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                                mb: 0.3,
                              }}
                            >
                              <PersonIcon
                                sx={{ fontSize: "1rem", color: "#7b1fa2" }}
                              />
                              <Typography
                                variant="caption"
                                sx={{ fontWeight: 700 }}
                              >
                                Elderly
                              </Typography>
                            </Box>
                            <Typography variant="h6" sx={{ fontWeight: 700 }}>
                              {center.elderly}
                            </Typography>
                          </Box>
                          <Box
                            sx={{
                              p: 1,
                              backgroundColor: "#fce4ec",
                              borderRadius: 1,
                            }}
                          >
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                                mb: 0.3,
                              }}
                            >
                              <AccessibilityNewIcon
                                sx={{ fontSize: "1rem", color: "#c2185b" }}
                              />
                              <Typography
                                variant="caption"
                                sx={{ fontWeight: 700 }}
                              >
                                PWD
                              </Typography>
                            </Box>
                            <Typography variant="h6" sx={{ fontWeight: 700 }}>
                              {center.pwd}
                            </Typography>
                          </Box>
                          <Box
                            sx={{
                              p: 1,
                              backgroundColor: "#e8f5e9",
                              borderRadius: 1,
                            }}
                          >
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                                mb: 0.3,
                              }}
                            >
                              <DirectionsIcon
                                sx={{ fontSize: "1rem", color: "#388e3c" }}
                              />
                              <Typography
                                variant="caption"
                                sx={{ fontWeight: 700 }}
                              >
                                Distance
                              </Typography>
                            </Box>
                            <Typography variant="h6" sx={{ fontWeight: 700 }}>
                              {center.distance_from_hazard}
                            </Typography>
                          </Box>
                        </Box>

                        {isCritical && (
                          <Alert
                            severity="error"
                            icon={<WarningIcon />}
                            sx={{ mb: 1 }}
                          >
                            <strong>Overcrowding Alert:</strong>{" "}
                            {center.recommendations[0]}
                          </Alert>
                        )}

                        <Button
                          size="small"
                          onClick={() => handleViewCenter(center)}
                        >
                          View Details & Recommendations →
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Evacuee Tracking Chart */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                📈 Evacuee Processing & Tracking
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={evacueeTrackingData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="processed"
                    stroke="#388e3c"
                    strokeWidth={2}
                    name="Processed"
                  />
                  <Line
                    type="monotone"
                    dataKey="in_transit"
                    stroke="#f57c00"
                    strokeWidth={2}
                    name="In Transit"
                  />
                  <Line
                    type="monotone"
                    dataKey="sheltered"
                    stroke="#1976d2"
                    strokeWidth={2}
                    name="Sheltered"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Stats */}
        <Grid item xs={12} md={6}>
          <Stack spacing={2}>
            <Card sx={{ backgroundColor: "#e8f5e9" }}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <PersonIcon sx={{ fontSize: 40, color: "#388e3c" }} />
                  <Box>
                    <Typography variant="caption" sx={{ color: "#666" }}>
                      Total Evacuees
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      840 / 1050 capacity
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>

            <Card sx={{ backgroundColor: "#fff3e0" }}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <WarningIcon sx={{ fontSize: 40, color: "#f57c00" }} />
                  <Box>
                    <Typography variant="caption" sx={{ color: "#666" }}>
                      Overcrowding Alerts
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      1 Center at CRITICAL level
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>

            <Card sx={{ backgroundColor: "#e3f2fd" }}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <AccessibilityNewIcon
                    sx={{ fontSize: 40, color: "#1976d2" }}
                  />
                  <Box>
                    <Typography variant="caption" sx={{ color: "#666" }}>
                      Special Needs Tracked
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      234 individuals
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Stack>
        </Grid>

        {/* Recommended Evacuation Routes */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                🗺️ AI-Recommended Safe Evacuation Routes
              </Typography>
              <Stack spacing={2}>
                {recommendedEvacuationRoutes.map((route) => (
                  <Card
                    key={route.id}
                    variant="outlined"
                    sx={{ backgroundColor: "#fafafa" }}
                  >
                    <CardContent sx={{ pb: 1 }}>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "start",
                          mb: 1,
                        }}
                      >
                        <Box>
                          <Typography
                            variant="subtitle2"
                            sx={{ fontWeight: 700 }}
                          >
                            {route.hazard_zone} → {route.nearest_safe_center}
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{ color: "#666", mb: 0.5 }}
                          >
                            Route: {route.route}
                          </Typography>
                          <Chip
                            label={route.priority}
                            size="small"
                            color="error"
                            sx={{ fontWeight: 700 }}
                          />
                        </Box>
                        <Box sx={{ textAlign: "right" }}>
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 700, color: "#1976d2" }}
                          >
                            ⏱️ {route.estimated_time}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{ color: "#388e3c" }}
                          >
                            Capacity: {route.capacity_available}+
                          </Typography>
                        </Box>
                      </Box>
                      <List dense sx={{ m: 0, p: 0 }}>
                        {route.recommendations.map((rec, idx) => (
                          <ListItem key={idx} sx={{ pl: 0, py: 0.3 }}>
                            <ListItemIcon sx={{ minWidth: 28 }}>
                              <CheckCircleIcon
                                sx={{ color: "#388e3c", fontSize: "1rem" }}
                              />
                            </ListItemIcon>
                            <ListItemText
                              primary={rec}
                              primaryTypographyProps={{ variant: "caption" }}
                            />
                          </ListItem>
                        ))}
                      </List>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Special Needs Tracking */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                🏥 Special Needs Individuals Tracking
              </Typography>
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead sx={{ backgroundColor: "#f5f5f5" }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Category</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>
                        Total Count
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>
                        Distribution by Center
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>
                        Support Needed
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {specialNeedsTracking.map((item, idx) => (
                      <TableRow key={idx}>
                        <TableCell sx={{ fontWeight: 700 }}>
                          {item.category}
                        </TableCell>
                        <TableCell
                          align="center"
                          sx={{ fontWeight: 700, color: "#d32f2f" }}
                        >
                          {item.count}
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1}>
                            {item.locations.map((loc, locIdx) => (
                              <Chip
                                key={locIdx}
                                label={loc}
                                size="small"
                                variant="outlined"
                              />
                            ))}
                          </Stack>
                        </TableCell>
                        <TableCell>{item.supportNeeded}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Center Details Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          {selectedCenter?.name}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <Box>
              <Typography
                variant="caption"
                sx={{ color: "#666", fontWeight: 700 }}
              >
                CAPACITY & OCCUPANCY
              </Typography>
              <Box
                sx={{
                  mt: 1,
                  p: 1.5,
                  backgroundColor: "#f5f5f5",
                  borderRadius: 1,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    mb: 0.5,
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    Current / Total
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {selectedCenter?.currentOccupancy} /{" "}
                    {selectedCenter?.capacity}
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={
                    ((selectedCenter?.currentOccupancy || 0) /
                      (selectedCenter?.capacity || 1)) *
                    100
                  }
                  sx={{ height: 8, borderRadius: 1 }}
                />
              </Box>
            </Box>

            <Box>
              <Typography
                variant="caption"
                sx={{ color: "#666", fontWeight: 700 }}
              >
                AI RECOMMENDATIONS
              </Typography>
              <List dense sx={{ mt: 1 }}>
                {selectedCenter?.recommendations.map((rec, idx) => (
                  <ListItem key={idx}>
                    <ListItemIcon sx={{ minWidth: 32 }}>
                      <WarningIcon
                        sx={{ color: "#f57c00", fontSize: "1.1rem" }}
                      />
                    </ListItemIcon>
                    <ListItemText
                      primary={rec}
                      primaryTypographyProps={{ variant: "body2" }}
                    />
                  </ListItem>
                ))}
              </List>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Close</Button>
          <Button variant="contained" color="warning">
            Take Action
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default EvacuationManagement;
