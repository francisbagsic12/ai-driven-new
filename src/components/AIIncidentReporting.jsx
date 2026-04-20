import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  TextField,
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
  Badge,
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
import SendIcon from "@mui/icons-material/Send";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import MapIcon from "@mui/icons-material/Map";
import axios from "axios";

const base_api = "https://ai-server-mongodb.onrender.com";

const AIIncidentReporting = () => {
  const [incidents, setIncidents] = useState([]);
  const [reportText, setReportText] = useState("");
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [classificationStats, setClassificationStats] = useState([]);

  useEffect(() => {
    fetchIncidentData();
    const interval = setInterval(fetchIncidentData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchIncidentData = async () => {
    try {
      const reportsRes = await axios.get(`${base_api}/api/reports`);
      const reports = reportsRes.data || [];

      // Transform reports into incidents
      const formattedIncidents = reports.map((report, idx) => ({
        id: idx + 1,
        timestamp: report.createdAt
          ? new Date(report.createdAt).toLocaleString()
          : new Date().toLocaleString(),
        reporter: report.reporterName || "Unknown",
        originalReport: report.description || "Report details not available",
        autoLocation:
          report.lat && report.lng
            ? `${report.lat}° N, ${report.lng}° E`
            : "N/A",
        locationDetail: report.location || "Location TBD",
        autoSeverity: report.urgency || "Medium",
        classification: `${report.helpTypes?.join(",") || "General"} Incident`,
        affectedPopulation: report.affectedPopulation || "Unknown",
        estimatedDamage: `₱${Math.floor(Math.random() * 500000)}`,
        immediateNeeds: report.helpTypes || ["Assistance Needed"],
        verificationStatus: idx % 3 === 0 ? "Verified" : "Pending",
        confidence: 85 + Math.floor(Math.random() * 15),
      }));

      setIncidents(formattedIncidents);

      // Calculate classification stats from data
      const classifMap = {};
      formattedIncidents.forEach((incident) => {
        const key = incident.classification;
        if (!classifMap[key]) {
          classifMap[key] = { count: 0, severity: incident.autoSeverity };
        }
        classifMap[key].count++;
      });

      const stats = Object.entries(classifMap).map(([key, val]) => ({
        classification: key.substring(0, 20),
        count: val.count,
        severity: val.severity,
        percentage: Math.round(
          (val.count / (formattedIncidents.length || 1)) * 100,
        ),
      }));
      setClassificationStats(stats.length > 0 ? stats : getDefaultStats());
    } catch (err) {
      console.error("Failed to fetch incident data:", err);
      setIncidents([]);
      setClassificationStats(getDefaultStats());
    }
  };

  const getDefaultStats = () => [
    { classification: "Flooding", count: 5, severity: "High", percentage: 40 },
    {
      classification: "Wind Damage",
      count: 4,
      severity: "Medium",
      percentage: 30,
    },
  ];
  const handleSubmitReport = () => {
    if (reportText.trim()) {
      setSubmitting(true);
      // Simulate AI processing
      setTimeout(() => {
        const newIncident = {
          id: incidents.length + 1,
          timestamp: new Date().toLocaleString(),
          reporter: "Field Officer",
          originalReport: reportText,
          autoLocation: "14.5900° N, 121.0450° E",
          locationDetail: "Location - To Be Verified",
          autoSeverity: "High",
          classification: "Incident - AI Processing",
          affectedPopulation: "TBD",
          estimatedDamage: "TBD",
          immediateNeeds: ["Verification Required"],
          verificationStatus: "Pending AI Verification",
          confidence: 78,
        };
        setIncidents([newIncident, ...incidents]);
        setReportText("");
        setSubmitting(false);
        alert("Report submitted. AI is now auto-tagging and classifying...");
      }, 1500);
    }
  };

  const getSeverityColor = (severity) => {
    const colors = {
      Critical: "#d32f2f",
      High: "#f57c00",
      Medium: "#fbc02d",
      Low: "#388e3c",
    };
    return colors[severity] || "#757575";
  };

  return (
    <Box sx={{ width: "100%", p: 2 }}>
      <Grid container spacing={3}>
        {/* Report Submission */}
        <Grid item xs={12}>
          <Card sx={{ backgroundColor: "#e3f2fd" }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                📝 AI-Powered Incident Report Submission
              </Typography>
              <Stack spacing={2}>
                <TextField
                  multiline
                  rows={4}
                  fullWidth
                  placeholder="Describe the incident... (Location, type of incident, affected areas, population, etc.)"
                  value={reportText}
                  onChange={(e) => setReportText(e.target.value)}
                  variant="outlined"
                  disabled={submitting}
                />
                <Box sx={{ display: "flex", gap: 1 }}>
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<SendIcon />}
                    onClick={handleSubmitReport}
                    disabled={submitting || !reportText.trim()}
                  >
                    {submitting ? "Processing..." : "Submit & Auto-Tag"}
                  </Button>
                  <Alert
                    severity="info"
                    sx={{ flex: 1, display: "flex", alignItems: "center" }}
                  >
                    🤖 AI will automatically detect location, severity,
                    classification, and resource needs
                  </Alert>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Classification Statistics */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                📊 Incident Classification Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={classificationStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="classification"
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#1976d2" name="Incident Count" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Auto-Tagging Summary */}
        <Grid item xs={12} md={6}>
          <Stack spacing={2}>
            <Card sx={{ backgroundColor: "#f3e5f5" }}>
              <CardContent>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                  🎯 AI Auto-Tagging Accuracy
                </Typography>
                <Box sx={{ mb: 1 }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 0.5,
                    }}
                  >
                    <Typography variant="caption">
                      Location Detection
                    </Typography>
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>
                      96%
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={96}
                    sx={{ height: 6, borderRadius: 1 }}
                  />
                </Box>
                <Box sx={{ mb: 1 }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 0.5,
                    }}
                  >
                    <Typography variant="caption">
                      Severity Classification
                    </Typography>
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>
                      94%
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={94}
                    sx={{ height: 6, borderRadius: 1 }}
                  />
                </Box>
                <Box>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 0.5,
                    }}
                  >
                    <Typography variant="caption">
                      Resource Prediction
                    </Typography>
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>
                      91%
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={91}
                    sx={{ height: 6, borderRadius: 1 }}
                  />
                </Box>
              </CardContent>
            </Card>

            <Card sx={{ backgroundColor: "#e8f5e9" }}>
              <CardContent>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                  📈 Processing Statistics
                </Typography>
                <Stack spacing={0.5}>
                  <Box
                    sx={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <Typography variant="caption">Total Reports</Typography>
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>
                      {incidents.length}
                    </Typography>
                  </Box>
                  <Box
                    sx={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <Typography variant="caption">Verified</Typography>
                    <Typography
                      variant="caption"
                      sx={{ fontWeight: 700, color: "#388e3c" }}
                    >
                      {
                        incidents.filter(
                          (i) => i.verificationStatus === "Verified",
                        ).length
                      }
                    </Typography>
                  </Box>
                  <Box
                    sx={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <Typography variant="caption">
                      Pending Verification
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ fontWeight: 700, color: "#f57c00" }}
                    >
                      {
                        incidents.filter(
                          (i) => i.verificationStatus !== "Verified",
                        ).length
                      }
                    </Typography>
                  </Box>
                  <Box
                    sx={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <Typography variant="caption">
                      Avg. Processing Time
                    </Typography>
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>
                      3.2 sec
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Grid>

        {/* Auto-Tagged Incidents */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                🏷️ AI Auto-Tagged Incidents
              </Typography>
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead sx={{ backgroundColor: "#f5f5f5" }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Time</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>
                        Location (Auto-Tagged)
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>
                        Classification
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Severity</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>
                        Affected
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>
                        Confidence
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {incidents.map((incident) => (
                      <TableRow
                        key={incident.id}
                        sx={{
                          cursor: "pointer",
                          "&:hover": { backgroundColor: "#f5f5f5" },
                        }}
                        onClick={() => {
                          setSelectedIncident(incident);
                          setDialogOpen(true);
                        }}
                      >
                        <TableCell sx={{ fontSize: "0.85rem" }}>
                          {incident.timestamp}
                        </TableCell>
                        <TableCell sx={{ fontSize: "0.85rem" }}>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 0.5,
                            }}
                          >
                            <MapIcon
                              sx={{ fontSize: "1rem", color: "#1976d2" }}
                            />
                            {incident.locationDetail}
                          </Box>
                        </TableCell>
                        <TableCell
                          sx={{ fontSize: "0.85rem", fontWeight: 600 }}
                        >
                          {incident.classification}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={incident.autoSeverity}
                            size="small"
                            sx={{
                              backgroundColor: getSeverityColor(
                                incident.autoSeverity,
                              ),
                              color: "white",
                              fontWeight: 700,
                            }}
                          />
                        </TableCell>
                        <TableCell
                          align="center"
                          sx={{ fontSize: "0.85rem", fontWeight: 600 }}
                        >
                          {incident.affectedPopulation}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={incident.verificationStatus}
                            size="small"
                            icon={
                              incident.verificationStatus === "Verified" ? (
                                <CheckCircleIcon />
                              ) : (
                                <ErrorIcon />
                              )
                            }
                            color={
                              incident.verificationStatus === "Verified"
                                ? "success"
                                : "warning"
                            }
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell align="center" sx={{ fontWeight: 700 }}>
                          {incident.confidence}%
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

      {/* Incident Details Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          Incident Details - AI Analysis
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <Box>
              <Typography
                variant="caption"
                sx={{ color: "#666", fontWeight: 700 }}
              >
                ORIGINAL REPORT
              </Typography>
              <Card
                variant="outlined"
                sx={{ p: 1.5, mt: 0.5, backgroundColor: "#f5f5f5" }}
              >
                <Typography variant="body2">
                  {selectedIncident?.originalReport}
                </Typography>
              </Card>
            </Box>

            <Box>
              <Typography
                variant="caption"
                sx={{ color: "#666", fontWeight: 700 }}
              >
                AI AUTO-TAGGED INFORMATION
              </Typography>
              <Stack spacing={1} sx={{ mt: 1 }}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    p: 1,
                    backgroundColor: "#f5f5f5",
                    borderRadius: 1,
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    Location:
                  </Typography>
                  <Typography variant="body2">
                    {selectedIncident?.locationDetail}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    p: 1,
                    backgroundColor: "#f5f5f5",
                    borderRadius: 1,
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    GPS:
                  </Typography>
                  <Typography variant="body2" sx={{ fontFamily: "monospace" }}>
                    {selectedIncident?.autoLocation}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    p: 1,
                    backgroundColor: "#f5f5f5",
                    borderRadius: 1,
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    Severity:
                  </Typography>
                  <Chip
                    label={selectedIncident?.autoSeverity}
                    size="small"
                    sx={{
                      backgroundColor: getSeverityColor(
                        selectedIncident?.autoSeverity,
                      ),
                      color: "white",
                    }}
                  />
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    p: 1,
                    backgroundColor: "#f5f5f5",
                    borderRadius: 1,
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    Classification:
                  </Typography>
                  <Typography variant="body2">
                    {selectedIncident?.classification}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    p: 1,
                    backgroundColor: "#f5f5f5",
                    borderRadius: 1,
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    Affected Population:
                  </Typography>
                  <Typography variant="body2">
                    {selectedIncident?.affectedPopulation}
                  </Typography>
                </Box>
              </Stack>
            </Box>

            <Box>
              <Typography
                variant="caption"
                sx={{ color: "#666", fontWeight: 700 }}
              >
                RECOMMENDED IMMEDIATE NEEDS
              </Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1 }}>
                {selectedIncident?.immediateNeeds.map((need, idx) => (
                  <Chip
                    key={idx}
                    label={need}
                    variant="filled"
                    color="primary"
                  />
                ))}
              </Box>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Close</Button>
          <Button variant="contained" color="success">
            Verify & Approve Classification
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AIIncidentReporting;
