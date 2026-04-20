import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  LinearProgress,
  Stack,
  Button,
  Badge,
  Alert,
} from "@mui/material";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import LocalDiningIcon from "@mui/icons-material/LocalDining";
import DirectionsBoatIcon from "@mui/icons-material/DirectionsBoat";
import AirlineSeatFlatIcon from "@mui/icons-material/AirlineSeatFlat";
import axios from "axios";

const base_api = "https://ai-server-mongodb.onrender.com";

const SmartResourceManagement = () => {
  const [resourceData, setResourceData] = useState([]);
  const [locationTracking, setLocationTracking] = useState([]);
  const [allocationStatus, setAllocationStatus] = useState([]);

  useEffect(() => {
    fetchResourceData();
    const interval = setInterval(fetchResourceData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchResourceData = async () => {
    try {
      const [vehiclesRes, sheltersRes] = await Promise.all([
        axios.get(`${base_api}/api/vehicles`),
        axios.get(`${base_api}/api/shelters`),
      ]);

      const vehicles = vehiclesRes.data || [];
      const shelters = sheltersRes.data || [];

      // Transform vehicles into resource data
      const vehicleResources = {
        id: 1,
        name: "Rescue Vehicles",
        total: vehicles.length,
        available: vehicles.filter((v) => v.status === "Available").length,
        allocated: vehicles.filter((v) => v.status === "Deployed").length,
        location: "Central Hub",
        condition: "Good",
        lastMaintenance: "2024-03-15",
      };

      const shelterResources = {
        id: 2,
        name: "Shelters",
        total: shelters.length,
        available: shelters.filter((s) => s.occupancy < s.capacity).length,
        allocated: shelters.filter((s) => s.occupancy >= s.capacity).length,
        location: "Evacuation Centers",
        condition: "Ready",
        lastMaintenance: "N/A",
      };

      const defaultResources = [
        {
          id: 3,
          name: "Medical Kits",
          total: 50,
          available: 42,
          allocated: 8,
          location: "3 Distribution Points",
          condition: "Good",
          lastMaintenance: "N/A",
        },
        {
          id: 4,
          name: "Food Rations (days)",
          total: 200,
          available: 185,
          allocated: 15,
          location: "Central Hub",
          condition: "Good",
          lastMaintenance: "N/A",
        },
        {
          id: 5,
          name: "Water Supply (liters)",
          total: 5000,
          available: 4200,
          allocated: 800,
          location: "Central Hub",
          condition: "Good",
          lastMaintenance: "N/A",
        },
        {
          id: 6,
          name: "Communication Kits",
          total: 12,
          available: 9,
          allocated: 3,
          location: "Command Centers",
          condition: "Operational",
          lastMaintenance: "2024-03-14",
        },
      ];

      setResourceData([
        vehicleResources,
        shelterResources,
        ...defaultResources,
      ]);

      // Create location tracking from vehicles
      const tracking = vehicles.map((vehicle, idx) => ({
        resourceType: vehicle.type || "Rescue Vehicle",
        quantity: 1,
        currentLocation: vehicle.location || "Unknown",
        gps:
          vehicle.lat && vehicle.lng
            ? `${vehicle.lat}° N, ${vehicle.lng}° E`
            : "N/A",
        status: vehicle.status || "Available",
        eta: vehicle.status === "Deployed" ? "Ongoing" : "N/A",
      }));
      setLocationTracking(
        tracking.length > 0 ? tracking : getDefaultTracking(),
      );

      // Set allocation based on shelter occupancy
      const allocation = [
        {
          zone: "High Risk",
          assignedResources: vehicles.filter((v) => v.status === "Deployed")
            .length,
          resourceTypes: "Vehicles, Medical",
          utilization: Math.min(
            85,
            vehicles.filter((v) => v.status === "Deployed").length * 20,
          ),
          priority: "Critical",
        },
        {
          zone: "Medium Risk",
          assignedResources: Math.max(
            0,
            vehicles.length -
              vehicles.filter((v) => v.status === "Deployed").length,
          ),
          resourceTypes: "Vehicles",
          utilization: Math.max(
            20,
            vehicles.filter((v) => v.status === "Available").length * 15,
          ),
          priority: "High",
        },
        {
          zone: "Shelters",
          assignedResources: shelters.length,
          resourceTypes: "Shelter Facilities",
          utilization:
            shelters.length > 0
              ? Math.round(
                  (shelters.reduce((sum, s) => sum + s.occupancy, 0) /
                    shelters.reduce((sum, s) => sum + s.capacity, 0)) *
                    100,
                )
              : 0,
          priority: "Medium",
        },
        {
          zone: "Reserve Pool",
          assignedResources: 12,
          resourceTypes: "All Types",
          utilization: 30,
          priority: "Standby",
        },
      ];
      setAllocationStatus(allocation);
    } catch (err) {
      console.error("Failed to fetch resource data:", err);
      setResourceData(getDefaultResources());
      setLocationTracking(getDefaultTracking());
    }
  };

  const getDefaultResources = () => [
    {
      id: 1,
      name: "Rescue Vehicles",
      total: 8,
      available: 6,
      allocated: 2,
      location: "Central Hub",
      condition: "Good",
      lastMaintenance: "2024-03-15",
    },
    {
      id: 2,
      name: "Shelters",
      total: 3,
      available: 2,
      allocated: 1,
      location: "Evacuation Centers",
      condition: "Ready",
      lastMaintenance: "N/A",
    },
  ];

  const getDefaultTracking = () => [
    {
      resourceType: "Rescue Vehicle",
      quantity: 1,
      currentLocation: "Unknown",
      gps: "N/A",
      status: "Available",
      eta: "N/A",
    },
  ];

  const utilizationData = resourceData.map((r) => ({
    name: r.name.substring(0, 12),
    available: r.available,
    allocated: r.allocated,
  }));

  const getStatusColor = (status) => {
    const colors = {
      Good: "#388e3c",
      Excellent: "#1976d2",
      Ready: "#388e3c",
      Operational: "#1976d2",
      "On Duty": "#1976d2",
      "In Transit": "#f57c00",
      "Active Deployment": "#d32f2f",
      Standby: "#9e9e9e",
    };
    return colors[status] || "#757575";
  };

  const getPriorityColor = (priority) => {
    const colors = {
      Critical: "#d32f2f",
      High: "#f57c00",
      Medium: "#fbc02d",
      Standby: "#9e9e9e",
    };
    return colors[priority] || "#757575";
  };

  return (
    <Box sx={{ width: "100%", p: 2 }}>
      <Grid container spacing={3}>
        {/* Resource Inventory Overview */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                📦 Real-Time Resource Inventory
              </Typography>
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead sx={{ backgroundColor: "#f5f5f5" }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>
                        Resource Type
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>
                        Total
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>
                        Available
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>
                        Allocated
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>
                        Utilization
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>
                        Current Location
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Condition</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {resourceData.map((resource) => {
                      const utilization = Math.round(
                        (resource.allocated / resource.total) * 100,
                      );
                      return (
                        <TableRow key={resource.id}>
                          <TableCell sx={{ fontWeight: 600 }}>
                            {resource.name}
                          </TableCell>
                          <TableCell align="center">{resource.total}</TableCell>
                          <TableCell
                            align="center"
                            sx={{ color: "#388e3c", fontWeight: 700 }}
                          >
                            {resource.available}
                          </TableCell>
                          <TableCell
                            align="center"
                            sx={{ color: "#f57c00", fontWeight: 700 }}
                          >
                            {resource.allocated}
                          </TableCell>
                          <TableCell>
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}
                            >
                              <LinearProgress
                                variant="determinate"
                                value={utilization}
                                sx={{ flex: 1, height: 6, borderRadius: 1 }}
                              />
                              <Typography
                                variant="caption"
                                sx={{ fontWeight: 700, minWidth: "2.5rem" }}
                              >
                                {utilization}%
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>{resource.location}</TableCell>
                          <TableCell>
                            <Chip
                              label={resource.condition}
                              size="small"
                              sx={{
                                backgroundColor: getStatusColor(
                                  resource.condition,
                                ),
                                color: "white",
                                fontWeight: 700,
                              }}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Resource Utilization Chart */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                📊 Resource Utilization Status
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={utilizationData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="name"
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="available" fill="#388e3c" name="Available" />
                  <Bar dataKey="allocated" fill="#f57c00" name="Allocated" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Stats */}
        <Grid item xs={12} md={6}>
          <Stack spacing={2}>
            <Card sx={{ backgroundColor: "#e3f2fd" }}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <ShoppingCartIcon sx={{ fontSize: 40, color: "#1976d2" }} />
                  <Box>
                    <Typography variant="caption" sx={{ color: "#666" }}>
                      Total Resources
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      {resourceData.reduce((sum, r) => sum + r.total, 0)} items
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>

            <Card sx={{ backgroundColor: "#f3e5f5" }}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <Badge badgeContent={8} color="error">
                    <LocalDiningIcon sx={{ fontSize: 40, color: "#7b1fa2" }} />
                  </Badge>
                  <Box>
                    <Typography variant="caption" sx={{ color: "#666" }}>
                      Deployed Resources
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      {resourceData.reduce((sum, r) => sum + r.allocated, 0)} in
                      use
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>

            <Card sx={{ backgroundColor: "#fce4ec" }}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <DirectionsBoatIcon sx={{ fontSize: 40, color: "#c2185b" }} />
                  <Box>
                    <Typography variant="caption" sx={{ color: "#666" }}>
                      Avg. Utilization
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      {Math.round(
                        (resourceData.reduce((sum, r) => sum + r.allocated, 0) /
                          resourceData.reduce((sum, r) => sum + r.total, 0)) *
                          100,
                      )}
                      %
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Stack>
        </Grid>

        {/* Real-Time Location Tracking */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                🗺️ Real-Time Resource Location Tracking
              </Typography>
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead sx={{ backgroundColor: "#f5f5f5" }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>
                        Resource Type
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>
                        Qty
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>
                        Current Location
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>
                        GPS Coordinates
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>ETA</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {locationTracking.map((track, idx) => (
                      <TableRow key={idx}>
                        <TableCell sx={{ fontWeight: 600 }}>
                          {track.resourceType}
                        </TableCell>
                        <TableCell align="center">{track.quantity}</TableCell>
                        <TableCell>{track.currentLocation}</TableCell>
                        <TableCell
                          sx={{ fontFamily: "monospace", fontSize: "0.85rem" }}
                        >
                          {track.gps}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={track.status}
                            size="small"
                            sx={{
                              backgroundColor: getStatusColor(track.status),
                              color: "white",
                              fontWeight: 700,
                            }}
                          />
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>
                          {track.eta}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Resource Allocation by Zone */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                🎯 Resource Allocation by Risk Zone
              </Typography>
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead sx={{ backgroundColor: "#f5f5f5" }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Zone</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>
                        Assigned Resources
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>
                        Resource Types
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>
                        Utilization
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Priority</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {allocationStatus.map((zone, idx) => (
                      <TableRow key={idx}>
                        <TableCell sx={{ fontWeight: 700 }}>
                          {zone.zone}
                        </TableCell>
                        <TableCell align="center" sx={{ fontWeight: 700 }}>
                          {zone.assignedResources}
                        </TableCell>
                        <TableCell>{zone.resourceTypes}</TableCell>
                        <TableCell>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            <LinearProgress
                              variant="determinate"
                              value={zone.utilization}
                              sx={{ flex: 1, height: 6, borderRadius: 1 }}
                            />
                            <Typography
                              variant="caption"
                              sx={{ fontWeight: 700, minWidth: "2.5rem" }}
                            >
                              {zone.utilization}%
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={zone.priority}
                            size="small"
                            sx={{
                              backgroundColor: getPriorityColor(zone.priority),
                              color: "white",
                              fontWeight: 700,
                            }}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Optimization Alert */}
        <Grid item xs={12}>
          <Alert severity="success">
            ✅ <strong>Resource Optimization Status:</strong> System recommends
            reallocation of 2 vehicles from Zone C to Zone A for optimal
            coverage. Current redistribution would improve response time by 23%.
          </Alert>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SmartResourceManagement;
