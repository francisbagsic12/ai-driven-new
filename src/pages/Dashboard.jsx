import {
  Box,
  Toolbar,
  Container,
  IconButton,
  Typography,
  CssBaseline,
  Stack,
  Tabs,
  Tab,
  Paper,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import { useState } from "react";
import Sidebar from "../components/Sidebar";
import SectionCard from "../components/SectionCard";
import ResourceChart from "../components/ResourceChat";
import ShelterChart from "../components/ShelterChart";
import WeatherForecast from "../components/WeatherForecast";
import OperationChart from "../components/OperationChart";
import ReportChart from "../components/ReportChart";
import PredictiveAnalytics from "../components/PredictiveAnalytics";
import AdminLiveMap from "../components/AdminLiveMap";

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const Dashboard = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [tabValue, setTabValue] = useState(0);

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const tabs = [
    {
      label: "📊 Overview",
      icon: "📊",
    },
    {
      label: "📍 Live Map",
      icon: "📍",
    },
    {
      label: "🔮 Predictive Analytics",
      icon: "🔮",
    },
  ];

  return (
    <Box
      sx={{ display: "flex", minHeight: "100vh", backgroundColor: "#f4f6f8" }}
    >
      <CssBaseline />

      <Sidebar
        mobileOpen={mobileOpen}
        handleDrawerToggle={handleDrawerToggle}
      />

      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, sm: 3 } }}>
        <Toolbar
          sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}
        >
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            🏛️ LGU Disaster Management & Decision Support Dashboard
          </Typography>
        </Toolbar>

        <Container maxWidth="xl">
          <Paper sx={{ mb: 3, backgroundColor: "#fff" }}>
            <Tabs
              value={tabValue}
              onChange={handleTabChange}
              variant="scrollable"
              scrollButtons="auto"
              aria-label="dashboard-tabs"
              sx={{
                borderBottom: 1,
                borderColor: "divider",
                "& .MuiTab-root": {
                  py: 2,
                  fontWeight: 600,
                  textTransform: "none",
                  fontSize: "0.95rem",
                },
                "& .Mui-selected": {
                  color: "#1976d2",
                  fontWeight: 700,
                },
              }}
            >
              {tabs.map((tab, index) => (
                <Tab key={index} label={tab.label} id={`tab-${index}`} />
              ))}
            </Tabs>
          </Paper>

          {/* Overview Tab */}
          <TabPanel value={tabValue} index={0}>
            <Stack spacing={3}>
              <SectionCard title="🌦️ Weather Forecast">
                <WeatherForecast />
              </SectionCard>

              <SectionCard title="📡 Operation Feed">
                <OperationChart />
              </SectionCard>

              <SectionCard title="🚚 Resources">
                <ResourceChart />
              </SectionCard>

              <SectionCard title="🏠 Shelter Status">
                <ShelterChart />
              </SectionCard>

              <SectionCard title="📊 Reports">
                <ReportChart />
              </SectionCard>
            </Stack>
          </TabPanel>

          {/* Live Map Tab */}
          {/* <TabPanel value={tabValue} index={1}>
            <Stack spacing={3}>
              <AdminLiveMap />
            </Stack>
          </TabPanel> */}

          {/* Predictive Analytics Tab */}
          <TabPanel value={tabValue} index={2}>
            <Stack spacing={3}>
              <SectionCard title="🔮 Predictive Analytics & Risk Forecasting">
                <PredictiveAnalytics />
              </SectionCard>
            </Stack>
          </TabPanel>
        </Container>
      </Box>
    </Box>
  );
};

export default Dashboard;
