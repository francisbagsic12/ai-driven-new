import {
  Box,
  Toolbar,
  AppBar,
  IconButton,
  Typography,
  Avatar,
  useMediaQuery,
  MenuItem,
  Menu,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Alert,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { useState } from "react";
import { useTheme } from "@mui/material/styles";
import quezonlogo from "../assets/quezonlogo.png";

const DashboardLayout = () => {
  const [anchorEl, setAnchorEl] = useState(null);

  const open = Boolean(anchorEl);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState(null);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const handleAvatarClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };
  const handleLogout = () => {
    localStorage.removeItem("token"); // or sessionStorage
    window.location.href = "/"; // redirect to login
  };

  const handleOpenSettings = () => {
    setSettingsOpen(true);
    setAnchorEl(null);
  };

  const handleCloseSettings = () => {
    setSettingsOpen(false);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordMessage(null);
  };

  const handlePasswordUpdate = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordMessage({ type: "error", text: "Please fill all fields." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage({
        type: "error",
        text: "New password and confirmation do not match.",
      });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordMessage({
        type: "error",
        text: "New password must be at least 6 characters.",
      });
      return;
    }

    try {
      const token = localStorage.getItem("token");
      if (!token)
        throw new Error("No authentication token found. Please log in again.");

      const res = await fetch(
        "https://ai-server-mongodb.onrender.com/api/admin/change-password",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            currentPassword,
            newPassword,
          }),
        },
      );

      const data = await res.json();
      if (!res.ok) {
        setPasswordMessage({
          type: "error",
          text: data.error || data.message || "Failed to change password.",
        });
        return;
      }

      setPasswordMessage({
        type: "success",
        text: "Password changed successfully!",
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      console.error("Password change failed:", err);
      setPasswordMessage({
        type: "error",
        text: err?.message || "Unknown error",
      });
    }
  };

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);
  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  return (
    <Box
      sx={{ display: "flex", minHeight: "100vh", backgroundColor: "#5bf1b8ff" }}
    >
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          zIndex: theme.zIndex.drawer + 1,
          backgroundColor: "#f7fafaea",
          color: "#333",
          borderBottom: "1px solid #e0e0e0",
        }}
      >
        <Toolbar
          sx={{ display: "flex", justifyContent: "space-between", px: 2 }}
        >
          <Box sx={{ display: "flex", alignItems: "center" }}>
            {isMobile && (
              <IconButton
                color="inherit"
                aria-label="open drawer"
                edge="start"
                onClick={handleDrawerToggle}
                sx={{ mr: 2 }}
              >
                <MenuIcon />
              </IconButton>
            )}
            <Box>
              <img
                style={{
                  width: "40px",
                  height: "40px",
                  margin: "1px",
                }}
                src={quezonlogo}
                alt=""
              />
            </Box>
            <Typography
              variant="body1"
              sx={{
                fontWeight: 600,
                margin: "1rem",
                fontSize: { xs: "0.875rem", sm: "1rem" },
              }}
            >
              Development of an AI-Driven Operational Assistant for Disaster
              Preparedness and Response in Quezon, Nueva Ecija
            </Typography>
          </Box>

          {/* Right-side welcome message with avatar */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="body2" sx={{ color: "#555", fontWeight: 500 }}>
              Welcome, Admin
            </Typography>
            <Avatar
              sx={{
                width: 32,
                height: 32,
                bgcolor: "#1976d2",
                cursor: "pointer",
              }}
              onClick={handleAvatarClick}
            >
              A
            </Avatar>
            <Menu
              anchorEl={anchorEl}
              open={open}
              onClose={handleClose}
              anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
              transformOrigin={{ vertical: "top", horizontal: "right" }}
            >
              <MenuItem onClick={handleOpenSettings}>Settings</MenuItem>
              <MenuItem onClick={handleLogout}>Logout</MenuItem>
            </Menu>

            <Dialog
              open={settingsOpen}
              onClose={handleCloseSettings}
              fullWidth
              maxWidth="xs"
            >
              <DialogTitle>Admin Settings</DialogTitle>
              <DialogContent>
                {passwordMessage && (
                  <Alert severity={passwordMessage.type} sx={{ mb: 2 }}>
                    {passwordMessage.text}
                  </Alert>
                )}
                <TextField
                  margin="dense"
                  label="Current Password"
                  type="password"
                  fullWidth
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
                <TextField
                  margin="dense"
                  label="New Password"
                  type="password"
                  fullWidth
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <TextField
                  margin="dense"
                  label="Confirm New Password"
                  type="password"
                  fullWidth
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </DialogContent>
              <DialogActions>
                <Button onClick={handleCloseSettings}>Cancel</Button>
                <Button variant="contained" onClick={handlePasswordUpdate}>
                  Change Password
                </Button>
              </DialogActions>
            </Dialog>
          </Box>
        </Toolbar>
      </AppBar>

      <Sidebar
        mobileOpen={mobileOpen}
        handleDrawerToggle={handleDrawerToggle}
        sidebarOpen={sidebarOpen}
        toggleSidebar={toggleSidebar}
      />

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, sm: 3 },
          mt: { xs: 7, sm: 8 },
          backgroundColor: "#e8f8f2",
          boxShadow: "0px 2px 4px rgba(0,0,0,0.1)",
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
};

export default DashboardLayout;
