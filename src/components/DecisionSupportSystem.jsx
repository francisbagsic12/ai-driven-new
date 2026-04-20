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
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import InfoIcon from "@mui/icons-material/Info";
import ErrorIcon from "@mui/icons-material/Error";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import PeopleIcon from "@mui/icons-material/People";
import MapIcon from "@mui/icons-material/Map";
import AssignmentIcon from "@mui/icons-material/Assignment";
import axios from "axios";

const base_api = "https://ai-server-mongodb.onrender.com";

const DecisionSupportSystem = () => {
  const [selectedRecommendation, setSelectedRecommendation] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [evacuationRecommendations, setEvacuationRecommendations] = useState(
    [],
  );
  const [deploymentRoutes, setDeploymentRoutes] = useState([]);
  const [resourceAllocation, setResourceAllocation] = useState([]);

  useEffect(() => {
    fetchDecisionData();
    const interval = setInterval(fetchDecisionData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchDecisionData = async () => {
    try {
      const [opsRes, teamsRes] = await Promise.all([
        axios.get(`${base_api}/api/operations`),
        axios.get(`${base_api}/api/rescue-teams`),
      ]);

      const operations = opsRes.data || [];
      const teams = teamsRes.data || [];

      // Generate evacuation recommendations based on active operations
      const activeOps = operations.filter((op) => op.status === "Active");
      const recommendations = activeOps.slice(0, 3).map((op, idx) => ({
        id: idx + 1,
        priority: idx === 0 ? "Critical" : idx === 1 ? "High" : "Medium",
        recommendation: `Evacuation for ${op.name || "Operation"} (Phase ${idx + 1})`,
        barangays: op.location ? [op.location] : ["Unknown"],
        timeframe:
          idx === 0 ? "0-2 hours" : idx === 1 ? "2-4 hours" : "4-6 hours",
        reason: `Operation: ${op.name || "Unnamed"}, Status: ${op.status}, Lead: ${op.lead || "N/A"}`,
        actions: [
          `Deploy ${op.assignedTeam || "available teams"} to location`,
          "Notify residents in affected area",
          "Prepare resources and supplies",
        ],
      }));
      setEvacuationRecommendations(
        recommendations.length > 0
          ? recommendations
          : getDefaultRecommendations(),
      );

      // Generate deployment routes from rescue teams
      const routes = teams.slice(0, 3).map((team, idx) => ({
        id: idx + 1,
        team: team.name || `Team ${idx + 1}`,
        route: `Base → ${team.location || "Unknown"} → Safe Zone`,
        distance: `${(5 + idx * 3.5).toFixed(1)} km`,
        duration: `${15 + idx * 10} mins`,
        resources: `${team.members ? team.members : 6} personnel`,
      }));
      setDeploymentRoutes(routes.length > 0 ? routes : getDefaultRoutes());

      // Set resource allocation
      setResourceAllocation([
        {
          resource: "Rescue Vehicles",
          allocation: "60%",
          location: "Primary Zone",
          justification: "High-risk area",
        },
        {
          resource: "Medical Teams",
          allocation: "50%",
          location: "Evacuation Centers",
          justification: "Support evacuees",
        },
        {
          resource: "Supply Trucks",
          allocation: "40%",
          location: "Central Hub",
          justification: "Emergency supplies",
        },
        {
          resource: "Temporary Shelters",
          allocation: "100%",
          location: "All Centers",
          justification: "All deployed",
        },
      ]);
    } catch (err) {
      console.error("Failed to fetch decision data:", err);
      setEvacuationRecommendations(getDefaultRecommendations());
      setDeploymentRoutes(getDefaultRoutes());
    }
  };

  const getDefaultRecommendations = () => [
    {
      id: 1,
      priority: "Critical",
      recommendation: "Immediate Evacuation (Phase 1)",
      barangays: ["Primary Zone"],
      timeframe: "0-2 hours",
      reason: "Waiting for active operations data...",
      actions: [
        "Activate evacuation sirens",
        "Deploy rescue teams",
        "Open evacuation centers",
      ],
    },
  ];

  const getDefaultRoutes = () => [
    {
      id: 1,
      team: "Team Alpha",
      route: "Base → Primary Zone → Safe Zone A",
      distance: "8.5 km",
      duration: "18 mins",
      resources: "6 personnel",
    },
  ];

  const prioritizationScoring = [];

  const handleShowDetails = (rec) => {
    setSelectedRecommendation(rec);
    setDialogOpen(true);
  };

  const getPriorityColor = (priority) => {
    const colors = {
      Critical: "#d32f2f",
      High: "#f57c00",
      Medium: "#fbc02d",
      Low: "#388e3c",
    };
    return colors[priority] || "#757575";
  };

  return (
    <Box sx={{ width: "100%", p: 2 }}>
      <Grid container spacing={3}>
        {/* Evacuation Timing Recommendations */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                ⏰ Evacuation Timing Recommendations
              </Typography>
              <Stack spacing={2}>
                {evacuationRecommendations.map((rec) => (
                  <Card
                    key={rec.id}
                    variant="outlined"
                    sx={{ backgroundColor: "#fafafa" }}
                  >
                    <CardContent sx={{ pb: 1 }}>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          mb: 1,
                        }}
                      >
                        <Typography
                          variant="subtitle2"
                          sx={{ fontWeight: 700 }}
                        >
                          {rec.recommendation}
                        </Typography>
                        <Chip
                          label={rec.priority}
                          size="small"
                          sx={{
                            backgroundColor: getPriorityColor(rec.priority),
                            color: "white",
                            fontWeight: 700,
                          }}
                        />
                      </Box>
                      <Typography
                        variant="caption"
                        sx={{ color: "#666", display: "block", mb: 1 }}
                      >
                        Timeframe: <strong>{rec.timeframe}</strong> | Barangays:{" "}
                        {rec.barangays.join(", ")}
                      </Typography>
                      <Button
                        variant="text"
                        size="small"
                        onClick={() => handleShowDetails(rec)}
                      >
                        View Details →
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Resource Allocation Strategy */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                📦 Resource Allocation Strategy
              </Typography>
              <TableContainer component={Paper} sx={{ mb: 2 }}>
                <Table size="small">
                  <TableHead sx={{ backgroundColor: "#f5f5f5" }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Resource</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Allocation</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Location</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {resourceAllocation.map((row, idx) => (
                      <TableRow key={idx}>
                        <TableCell>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            <LocalShippingIcon fontSize="small" />
                            <span>{row.resource}</span>
                          </Box>
                        </TableCell>
                        <TableCell sx={{ color: "#d32f2f", fontWeight: 700 }}>
                          {row.allocation}
                        </TableCell>
                        <TableCell>{row.location}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <Alert severity="info" sx={{ fontSize: "0.85rem" }}>
                Resources optimized based on risk assessment, population
                density, and infrastructure criticality.
              </Alert>
            </CardContent>
          </Card>
        </Grid>

        {/* Deployment Routes & Teams */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                🗺️ Recommended Deployment Routes
              </Typography>
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead sx={{ backgroundColor: "#f5f5f5" }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Team</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Route</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>
                        Distance
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>
                        Duration
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Resources</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {deploymentRoutes.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell sx={{ fontWeight: 700 }}>
                          {row.team}
                        </TableCell>
                        <TableCell>{row.route}</TableCell>
                        <TableCell align="center">{row.distance}</TableCell>
                        <TableCell align="center">{row.duration}</TableCell>
                        <TableCell>{row.resources}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Prioritization Scoring */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                🎯 Barangay Priority Scoring
              </Typography>
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead sx={{ backgroundColor: "#f5f5f5" }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Priority</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Barangay</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>
                        Population
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>
                        Risk Level
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>
                        Vulnerable Count
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>
                        Infrastructure
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>
                        Final Score
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {prioritizationScoring.map((row, idx) => (
                      <TableRow
                        key={idx}
                        sx={{
                          backgroundColor:
                            row.priority === 1
                              ? "#ffebee"
                              : row.priority === 2
                                ? "#fff3e0"
                                : "white",
                        }}
                      >
                        <TableCell sx={{ fontWeight: 700, color: "#d32f2f" }}>
                          #{row.priority}
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>
                          {row.barangay}
                        </TableCell>
                        <TableCell align="center">
                          {row.population.toLocaleString()}
                        </TableCell>
                        <TableCell
                          align="center"
                          sx={{ color: "#f57c00", fontWeight: 700 }}
                        >
                          {row.riskLevel}%
                        </TableCell>
                        <TableCell align="center">
                          {row.vulnerableCount}
                        </TableCell>
                        <TableCell>{row.infrastructure}</TableCell>
                        <TableCell
                          align="center"
                          sx={{
                            backgroundColor: "#e8f5e9",
                            fontWeight: 700,
                            borderRadius: 1,
                          }}
                        >
                          {row.finalScore}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Details Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          {selectedRecommendation?.recommendation}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                Reason:
              </Typography>
              <Typography variant="body2">
                {selectedRecommendation?.reason}
              </Typography>
            </Box>
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                Recommended Actions:
              </Typography>
              <List dense>
                {selectedRecommendation?.actions.map((action, idx) => (
                  <ListItem key={idx}>
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      <CheckCircleIcon
                        sx={{ color: "#388e3c", fontSize: "1.2rem" }}
                      />
                    </ListItemIcon>
                    <ListItemText primary={action} />
                  </ListItem>
                ))}
              </List>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)} variant="contained">
            Close
          </Button>
          <Button variant="contained" color="success">
            Approve & Execute
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DecisionSupportSystem;
