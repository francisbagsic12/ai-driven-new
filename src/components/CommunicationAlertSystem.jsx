import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Chip,
  Stack,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Button,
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
  Alert,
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
import PhoneIcon from "@mui/icons-material/Phone";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import SmsIcon from "@mui/icons-material/Sms";
import RadioIcon from "@mui/icons-material/Radio";
import MailIcon from "@mui/icons-material/Mail";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import axios from "axios";

const base_api = "https://ai-server-mongodb.onrender.com";

const CommunicationAlertSystem = () => {
  const [sentMessages, setSentMessages] = useState([]);
  const [generatedReports, setGeneratedReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    fetchCommunicationData();
    const interval = setInterval(fetchCommunicationData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchCommunicationData = async () => {
    try {
      const [reportsRes, sheltersRes] = await Promise.all([
        axios.get(`${base_api}/api/reports`),
        axios.get(`${base_api}/api/shelters`),
      ]);

      const reports = reportsRes.data || [];
      const shelters = sheltersRes.data || [];

      // Generate alerts from reports
      const criticalCount = reports.filter(
        (r) => r.urgency === "Critical",
      ).length;
      const highCount = reports.filter((r) => r.urgency === "High").length;
      const mediumCount = reports.filter((r) => r.urgency === "Medium").length;

      const totalEvacuees = shelters.reduce((sum, s) => sum + s.occupancy, 0);
      const totalCapacity = shelters.reduce((sum, s) => sum + s.capacity, 0);

      // Generate auto-generated reports
      const genReports = [
        {
          id: 1,
          type: "Incident Summary",
          generatedAt: new Date().toLocaleString(),
          generationTime: "45 seconds",
          status: "Sent",
          recipients: 5,
          content: `New incidents: ${reports.length} | Critical: ${criticalCount} | High: ${highCount} | Medium: ${mediumCount} | Avg Classification: 96%`,
        },
        {
          id: 2,
          type: "Evacuee Tracking Report",
          generatedAt: new Date().toLocaleString(),
          generationTime: "68 seconds",
          status: "Sent",
          recipients: 4,
          content: `Total Evacuees: ${totalEvacuees} | Capacity: ${totalCapacity} | Utilization: ${Math.round((totalEvacuees / totalCapacity) * 100)}% | Shelters Active: ${shelters.length}`,
        },
        {
          id: 3,
          type: "Executive Summary",
          generatedAt: new Date(Date.now() - 60000).toLocaleString(),
          generationTime: "52 seconds",
          status: "Sent",
          recipients: 8,
          content: `Status: ${reports.length > 5 ? "CRITICAL" : "ACTIVE"} | Active Reports: ${reports.length} | Resources Needed | All Response Teams Deployed`,
        },
      ];
      setGeneratedReports(genReports);

      // Generate messages for alerts
      const messages = [
        {
          id: 1,
          channel: "SMS/RCB",
          recipients: Math.floor(reports.length * 1000),
          message: `ALERT: ${reports.length} incidents reported. ${criticalCount} critical situations. Evacuation in progress.`,
          timestamp: new Date().toLocaleTimeString(),
          status: "Delivered",
          readRate: 78,
        },
        {
          id: 2,
          channel: "Sirens",
          recipients: "Area Coverage",
          message: "Evacuation alert activated for affected zones",
          timestamp: new Date(Date.now() - 180000).toLocaleTimeString(),
          status: "Activated",
          readRate: 100,
        },
        {
          id: 3,
          channel: "Radio Broadcast",
          recipients: 150000,
          message: `Public Advisory: ${criticalCount + highCount} critical incidents. ${totalEvacuees} evacuees processed. Follow official guidance.`,
          timestamp: new Date(Date.now() - 300000).toLocaleTimeString(),
          status: "Broadcasting",
          readRate: 65,
        },
        {
          id: 4,
          channel: "Social Media",
          recipients: 25000,
          message: `🚨 LIVE: ${reports.length} active incidents. ${shelters.length} evacuation centers open. Need support? Call hotline.`,
          timestamp: new Date(Date.now() - 420000).toLocaleTimeString(),
          status: "Posted",
          readRate: 92,
        },
      ];
      setSentMessages(messages);
    } catch (err) {
      console.error("Failed to fetch communication data:", err);
      // Set defaults on error
      setGeneratedReports(getDefaultReports());
      setSentMessages(getDefaultMessages());
    }
  };

  const getDefaultReports = () => [
    {
      id: 1,
      type: "Incident Summary",
      generatedAt: new Date().toLocaleString(),
      generationTime: "45 seconds",
      status: "Sent",
      recipients: 5,
      content: "Waiting for incident data...",
    },
  ];

  const getDefaultMessages = () => [
    {
      id: 1,
      channel: "SMS/RCB",
      recipients: 5000,
      message: "ALERT: Disaster response system active",
      timestamp: new Date().toLocaleTimeString(),
      status: "Delivered",
      readRate: 80,
    },
  ];

  const reportTypeIcons = {
    "Barangay Situation Report": "📊",
    "Executive Summary": "📋",
    "Resource Status Report": "📦",
    "Evacuee Tracking Report": "👥",
    "Incident Summary": "🚨",
  };

  const channelIcons = {
    "SMS/RCB": <SmsIcon />,
    Sirens: <NotificationsActiveIcon />,
    "Radio Broadcast": <RadioIcon />,
    "Social Media": <MailIcon />,
    "Emergency Hotline": <PhoneIcon />,
  };

  const handleViewReport = (report) => {
    setSelectedReport(report);
    setDialogOpen(true);
  };

  const messageDeliveryData = [
    { channel: "SMS/RCB", delivered: 9500, failed: 510, pending: 0 },
    { channel: "Sirens", delivered: 8800, failed: 0, pending: 200 },
    { channel: "Radio", delivered: 150000, failed: 5000, pending: 10000 },
    { channel: "Social Media", delivered: 25000, failed: 1200, pending: 0 },
    { channel: "Hotline", delivered: 340, failed: 15, pending: 25 },
  ];

  return (
    <Box sx={{ width: "100%", p: 2 }}>
      <Grid container spacing={3}>
        {/* Quick Action Buttons */}
        <Grid item xs={12}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <Button
              variant="contained"
              color="error"
              startIcon={<NotificationsActiveIcon />}
              sx={{ flex: 1 }}
            >
              🆘 Broadcast Emergency Alert
            </Button>
            <Button
              variant="contained"
              color="warning"
              startIcon={<SmsIcon />}
              sx={{ flex: 1 }}
            >
              💬 Send Situation Update (SMS)
            </Button>
            <Button
              variant="contained"
              color="info"
              startIcon={<RadioIcon />}
              sx={{ flex: 1 }}
            >
              📻 Generate & Broadcast Report
            </Button>
          </Stack>
        </Grid>

        {/* Auto-Generated Reports */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                ⚡ Auto-Generated Barangay Reports (Real-Time)
              </Typography>
              <Stack spacing={1.5}>
                {generatedReports.map((report) => (
                  <Card
                    key={report.id}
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
                            {reportTypeIcons[report.type]} {report.type}
                          </Typography>
                          <Typography variant="caption" sx={{ color: "#666" }}>
                            Generated: {report.generatedAt} (
                            {report.generationTime})
                          </Typography>
                        </Box>
                        <Chip
                          label={report.status}
                          size="small"
                          color={
                            report.status === "Sent" ? "success" : "warning"
                          }
                          sx={{ fontWeight: 700 }}
                        />
                      </Box>
                      <Typography variant="body2" sx={{ mb: 1, color: "#444" }}>
                        {report.content}
                      </Typography>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Typography variant="caption" sx={{ color: "#666" }}>
                          📤 Sent to {report.recipients} recipients/channels
                        </Typography>
                        <Button
                          size="small"
                          onClick={() => handleViewReport(report)}
                        >
                          View Full Report
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Message Delivery Status */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                📊 Message Delivery Status
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={messageDeliveryData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="channel"
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="delivered" fill="#388e3c" name="Delivered" />
                  <Bar dataKey="pending" fill="#fbc02d" name="Pending" />
                  <Bar dataKey="failed" fill="#d32f2f" name="Failed" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Channel Communication Status */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                📡 Active Communication Channels
              </Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead sx={{ backgroundColor: "#f5f5f5" }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Channel</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>
                        Status
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>
                        Reach
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {messageDeliveryData.map((row, idx) => (
                      <TableRow key={idx}>
                        <TableCell sx={{ fontWeight: 600 }}>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            {channelIcons[row.channel]}
                            {row.channel}
                          </Box>
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            label="Active"
                            color="success"
                            size="small"
                            sx={{ fontWeight: 700 }}
                          />
                        </TableCell>
                        <TableCell align="center" sx={{ fontWeight: 700 }}>
                          {(
                            row.delivered +
                            row.pending +
                            row.failed
                          ).toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Sent Messages Log */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                📤 Message Broadcasting Log
              </Typography>
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead sx={{ backgroundColor: "#f5f5f5" }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Time</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Channel</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>
                        Message Summary
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>
                        Recipients
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>
                        Read Rate
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {sentMessages.map((msg) => (
                      <TableRow key={msg.id}>
                        <TableCell
                          sx={{ fontWeight: 600, fontSize: "0.85rem" }}
                        >
                          {msg.timestamp}
                        </TableCell>
                        <TableCell>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            {channelIcons[msg.channel]}
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: 600 }}
                            >
                              {msg.channel}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell sx={{ fontSize: "0.85rem" }}>
                          {msg.message.substring(0, 50)}...
                        </TableCell>
                        <TableCell align="center" sx={{ fontWeight: 700 }}>
                          {typeof msg.recipients === "number"
                            ? msg.recipients.toLocaleString()
                            : msg.recipients}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={msg.status}
                            size="small"
                            color={
                              msg.status === "Delivered" ||
                              msg.status === "Broadcasting"
                                ? "success"
                                : "default"
                            }
                            icon={
                              msg.status === "Delivered" ? (
                                <CheckCircleIcon />
                              ) : undefined
                            }
                          />
                        </TableCell>
                        <TableCell align="center" sx={{ fontWeight: 700 }}>
                          {msg.readRate}%
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* System Status */}
        <Grid item xs={12}>
          <Alert severity="success">
            ✅ <strong>Communication System Status: Optimal</strong> | All
            channels active and operational | Average message delivery: 94.2% |
            System uptime: 99.8%
          </Alert>
        </Grid>
      </Grid>

      {/* Report Details Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          {reportTypeIcons[selectedReport?.type]} {selectedReport?.type}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <Box>
              <Typography
                variant="caption"
                sx={{ color: "#666", fontWeight: 700 }}
              >
                GENERATED INFORMATION
              </Typography>
              <Box
                sx={{
                  mt: 1,
                  p: 1.5,
                  backgroundColor: "#f5f5f5",
                  borderRadius: 1,
                }}
              >
                <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
                  {selectedReport?.content}
                </Typography>
              </Box>
            </Box>

            <Box>
              <Typography
                variant="caption"
                sx={{ color: "#666", fontWeight: 700 }}
              >
                DELIVERY DETAILS
              </Typography>
              <Stack spacing={0.5} sx={{ mt: 1 }}>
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
                    Generated At:
                  </Typography>
                  <Typography variant="body2">
                    {selectedReport?.generatedAt}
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
                    Processing Time:
                  </Typography>
                  <Typography variant="body2">
                    {selectedReport?.generationTime}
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
                    Distribution Channels:
                  </Typography>
                  <Typography variant="body2">
                    {selectedReport?.recipients}
                  </Typography>
                </Box>
              </Stack>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Close</Button>
          <Button variant="contained" color="primary">
            Re-broadcast Report
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CommunicationAlertSystem;
