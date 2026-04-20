import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  LinearProgress,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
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
} from "recharts";
import axios from "axios";

const base_api = "https://ai-server-mongodb.onrender.com";

const PredictiveAnalytics = () => {
  const [riskData, setRiskData] = useState([]);
  const [vulnerablePopulations, setVulnerablePopulations] = useState([]);
  const [activReports, setActiveReports] = useState(0);
  const [activeOperations, setActiveOperations] = useState(0);
  const [shelterOccupancy, setShelterOccupancy] = useState(0);

  useEffect(() => {
    fetchAnalyticsData();
    const interval = setInterval(fetchAnalyticsData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      const [reportsRes, opsRes, sheltersRes, vehiclesRes] = await Promise.all([
        axios.get(`${base_api}/api/reports`),
        axios.get(`${base_api}/api/operations`),
        axios.get(`${base_api}/api/shelters`),
        axios.get(`${base_api}/api/vehicles`),
      ]);

      const reports = reportsRes.data || [];
      const operations = opsRes.data || [];
      const shelters = sheltersRes.data || [];
      const vehicles = vehiclesRes.data || [];

      // Calculate active reports
      setActiveReports(reports.length);

      // Calculate active operations
      const activeOps = operations.filter(
        (op) => op.status === "Active",
      ).length;
      setActiveOperations(activeOps);

      // Calculate shelter occupancy
      const totalOccupancy = shelters.reduce((sum, s) => sum + s.occupancy, 0);
      const totalCapacity = shelters.reduce((sum, s) => sum + s.capacity, 0);
      const occupancyPercent =
        totalCapacity > 0 ? (totalOccupancy / totalCapacity) * 100 : 0;
      setShelterOccupancy(Math.round(occupancyPercent));

      // Generate risk data based on actual reports
      const urgencyCount = {
        High: reports.filter((r) => r.urgency === "High").length,
        Medium: reports.filter((r) => r.urgency === "Medium").length,
        Low: reports.filter((r) => r.urgency === "Low").length,
      };

      const riskScore =
        (urgencyCount.High * 100 +
          urgencyCount.Medium * 50 +
          urgencyCount.Low * 10) /
        (reports.length || 1);

      const riskChartData = [
        {
          period: "Now",
          risk: riskScore,
          reported: reports.length,
          active: activeOps,
        },
        {
          period: "Trend",
          risk: Math.max(0, riskScore - 5),
          reported: Math.max(0, reports.length - 2),
          active: Math.max(0, activeOps - 1),
        },
      ];
      setRiskData(riskChartData);

      // Generate vulnerable populations based on reports by urgency
      const vulnerablePops = [
        {
          location: "High Urgency Zones",
          count: urgencyCount.High,
          percentage: Math.round(
            (urgencyCount.High / (reports.length || 1)) * 100,
          ),
          riskLevel: "Critical",
        },
        {
          location: "Medium Urgency Zones",
          count: urgencyCount.Medium,
          percentage: Math.round(
            (urgencyCount.Medium / (reports.length || 1)) * 100,
          ),
          riskLevel: "High",
        },
        {
          location: "Low Urgency Zones",
          count: urgencyCount.Low,
          percentage: Math.round(
            (urgencyCount.Low / (reports.length || 1)) * 100,
          ),
          riskLevel: "Medium",
        },
        {
          location: "Deployed Teams",
          count: vehicles.filter((v) => v.status === "Deployed").length,
          percentage: Math.round(
            (vehicles.filter((v) => v.status === "Deployed").length /
              (vehicles.length || 1)) *
              100,
          ),
          riskLevel: "Managed",
        },
      ];
      setVulnerablePopulations(vulnerablePops);
    } catch (err) {
      console.error("Failed to fetch analytics data:", err);
    }
  };

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case "Critical":
        return "error";
      case "High":
        return "warning";
      case "Medium":
        return "info";
      case "Managed":
        return "success";
      default:
        return "default";
    }
  };

  return (
    <Box sx={{ width: "100%", p: 2 }}>
      <Grid container spacing={3}>
        {/* KPI Cards */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: "#ffebee" }}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Active Reports
              </Typography>
              <Typography variant="h4">{activReports}</Typography>
              <LinearProgress
                variant="determinate"
                value={Math.min(activReports * 10, 100)}
                sx={{ mt: 1 }}
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: "#fff3e0" }}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Active Operations
              </Typography>
              <Typography variant="h4">{activeOperations}</Typography>
              <LinearProgress
                variant="determinate"
                value={Math.min(activeOperations * 20, 100)}
                sx={{ mt: 1 }}
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: "#e8f5e9" }}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Shelter Occupancy
              </Typography>
              <Typography variant="h4">{shelterOccupancy}%</Typography>
              <LinearProgress
                variant="determinate"
                value={shelterOccupancy}
                sx={{ mt: 1 }}
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: "#f3e5f5" }}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Real-time Status
              </Typography>
              <Typography variant="h6">Live</Typography>
              <Chip
                label="Connected"
                size="small"
                color="success"
                sx={{ mt: 1 }}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Risk Forecast Chart */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                📊 Current Incident Overview
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={riskData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="period" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="reported" fill="#FF6B6B" name="Reports" />
                  <Bar dataKey="active" fill="#FFA500" name="Active Ops" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Risk Distribution */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                ⚠️ Incident Distribution by Urgency
              </Typography>
              <Stack spacing={2}>
                {vulnerablePopulations.map((pop, idx) => (
                  <Box key={idx}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        mb: 1,
                      }}
                    >
                      <Typography variant="body2">{pop.location}</Typography>
                      <Chip
                        label={`${pop.count} incidents`}
                        size="small"
                        color={getRiskColor(pop.riskLevel)}
                        variant="outlined"
                      />
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={pop.percentage}
                      color={getRiskColor(pop.riskLevel)}
                      sx={{ height: 8, borderRadius: 1 }}
                    />
                    <Typography variant="caption" sx={{ mt: 0.5 }}>
                      {pop.percentage}% of total incidents
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Incident Summary Table */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                📋 Active Incident Summary
              </Typography>
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead sx={{ backgroundColor: "#f5f5f5" }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>
                        Urgency Level
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>
                        Count
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>
                        Recommendation
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {vulnerablePopulations.map((pop, idx) => (
                      <TableRow key={idx}>
                        <TableCell>{pop.location}</TableCell>
                        <TableCell align="right">{pop.count}</TableCell>
                        <TableCell>
                          <Chip
                            label={pop.riskLevel}
                            size="small"
                            color={getRiskColor(pop.riskLevel)}
                          />
                        </TableCell>
                        <TableCell>
                          {pop.riskLevel === "Critical" &&
                            "🚨 Immediate response needed"}
                          {pop.riskLevel === "High" && "⚠️ Priority deployment"}
                          {pop.riskLevel === "Medium" && "📍 Monitor closely"}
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
    </Box>
  );
};

export default PredictiveAnalytics;
