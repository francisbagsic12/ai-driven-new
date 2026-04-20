import React, { useState, useEffect } from "react";
import {
  Paper,
  Box,
  Typography,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
} from "@mui/material";
import axios from "axios";

const base_api = "https://ai-server-mongodb.onrender.com";

const SuccessReportHistory = () => {
  const [reportHistory, setReportHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchReportHistory();
  }, []);

  const fetchReportHistory = async () => {
    try {
      const response = await axios.get(`${base_api}/api/reports/history`);
      setReportHistory(response.data);
    } catch (error) {
      console.error("Failed to fetch report history:", error);
    }
  };

  return (
    <Box sx={{ p: 3, width: "100%" }}>
      <Typography
        variant="h4"
        sx={{ mb: 3, fontWeight: "bold", color: "#1976d2" }}
      >
        ✅ Successful Report History
      </Typography>

      <Paper sx={{ p: 3, borderRadius: 2 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold" }}>
          Completed Operations Overview
        </Typography>

        <TextField
          label="Search Reports"
          variant="outlined"
          size="small"
          fullWidth
          sx={{ mb: 3 }}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by reporter, location, or message..."
        />

        <TableContainer sx={{ maxHeight: 600 }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                <TableCell sx={{ fontWeight: "bold" }}>Reporter</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Urgency</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Help Types</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Location</TableCell>
                <TableCell sx={{ fontWeight: "bold", maxWidth: 250 }}>
                  Message
                </TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>
                  Date Completed
                </TableCell>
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
                    <TableCell sx={{ maxWidth: 250, wordWrap: "break-word" }}>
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

        {reportHistory.filter((r) => r.status === "Completed").length === 0 && (
          <Typography
            variant="body1"
            sx={{ textAlign: "center", mt: 3, color: "text.secondary" }}
          >
            No completed reports found.
          </Typography>
        )}
      </Paper>
    </Box>
  );
};

export default SuccessReportHistory;
