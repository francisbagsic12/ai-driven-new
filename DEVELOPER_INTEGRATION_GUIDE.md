# 🔧 Developer Integration Guide

## System Architecture Overview

```
Dashboard.jsx
├── Tabs Navigation (8 tabs)
├── PredictiveAnalytics.jsx
│   ├── Recharts (LineChart, BarChart)
│   ├── Material-UI Components
│   └── Mock Data
├── DecisionSupportSystem.jsx
│   ├── Dialog components
│   ├── Priority scoring logic
│   └── Recommendation engine
├── ActionPlanGenerator.jsx
│   ├── Stepper workflow
│   └── DRRM alignment
├── SmartResourceManagement.jsx
│   ├── Real-time tracking
│   └── Utilization analytics
├── AIIncidentReporting.jsx
│   ├── AI classification
│   └── Auto-tagging system
├── CommunicationAlertSystem.jsx
│   ├── Multi-channel broadcasting
│   └── Report generation
├── EvacuationManagement.jsx
│   ├── Occupancy monitoring
│   └── Special needs tracking
└── GISSituationalAwareness.jsx
    ├── Map visualization
    └── Layer management
```

---

## 📦 Dependencies & Imports

### Material-UI Components Used:

```javascript
// Common imports in all components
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
  Button,
  Stack,
  Alert,
  Dialog,
  LinearProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from "@mui/material";

// Icons
import {
  WarningIcon,
  ErrorIcon,
  CheckCircleIcon,
  MapIcon,
  PersonIcon,
  AccessibilityNewIcon,
  // ... and many more MUI Icons
} from "@mui/icons-material";
```

### Chart Library:

```javascript
import {
  LineChart,
  BarChart,
  PieChart,
  ScatterChart,
  Line,
  Bar,
  Pie,
  Cell,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
```

### React Hooks:

```javascript
import { useState, useEffect } from "react";
```

---

## 🔌 API Integration Points

Each component has mock data that should be replaced with API calls:

### 1. **PredictiveAnalytics.jsx**

```javascript
// Replace with your API call
useEffect(() => {
  // OLD: setRiskData(data);
  // NEW:
  fetchRiskData().then((data) => setRiskData(data));
}, []);

// API Endpoints needed:
// GET /api/predictive-analytics/risk-forecast
// GET /api/predictive-analytics/vulnerable-populations
// GET /api/predictive-analytics/infrastructure-risk
```

### 2. **DecisionSupportSystem.jsx**

```javascript
// API Endpoints needed:
// GET /api/dss/evacuation-recommendations
// GET /api/dss/resource-allocation
// GET /api/dss/deployment-routes
// GET /api/dss/priority-scoring
```

### 3. **SmartResourceManagement.jsx**

```javascript
// API Endpoints needed:
// GET /api/resources/inventory
// GET /api/resources/location-tracking (real-time)
// GET /api/resources/allocation-status
// POST /api/resources/reallocate
```

### 4. **AIIncidentReporting.jsx**

```javascript
// API Endpoints needed:
// POST /api/incidents/submit-report
// GET /api/incidents/auto-tags
// GET /api/incidents/classification-stats
// PATCH /api/incidents/{id}/verify
```

### 5. **CommunicationAlertSystem.jsx**

```javascript
// API Endpoints needed:
// POST /api/communication/broadcast-alert
// POST /api/communication/generate-report
// GET /api/communication/delivery-status
// GET /api/communication/sent-messages
```

### 6. **EvacuationManagement.jsx**

```javascript
// API Endpoints needed:
// GET /api/evacuation/centers-status
// GET /api/evacuation/evacuee-tracking
// GET /api/evacuation/routes
// GET /api/evacuation/special-needs
// PATCH /api/evacuation/redistribution
```

### 7. **GISSituationalAwareness.jsx**

```javascript
// API Endpoints needed:
// GET /api/gis/heatmap-data
// GET /api/gis/affected-zones
// GET /api/gis/evacuation-centers
// GET /api/gis/road-conditions
// GET /api/gis/resource-positions
```

---

## 🚀 Implementation Steps

### Step 1: Connect to Backend

```javascript
// Create an API service file: src/services/apiService.js
export const fetchRiskForecasts = async () => {
  try {
    const response = await fetch("/api/predictive-analytics/risk-forecast");
    return await response.json();
  } catch (error) {
    console.error("Error fetching risk forecasts:", error);
    return [];
  }
};

// Then use in component:
useEffect(() => {
  fetchRiskForecasts().then(setRiskData);
}, []);
```

### Step 2: Add Type Safety (TypeScript)

```typescript
// Create src/types/analytics.ts
export interface RiskData {
  week: string;
  riskLevel: number;
  affectedPopulation: number;
  estimatedDamage: number;
}

export interface VulnerablePopulation {
  barangay: string;
  population: number;
  riskLevel: "Critical" | "High" | "Medium" | "Low";
  elderly: number;
  persons_pwd: number;
}
```

### Step 3: State Management (Optional - if needed)

```javascript
// Use Context API for app-wide state:
// src/context/DisasterContext.jsx
export const DisasterContext = createContext();

export const DisasterProvider = ({ children }) => {
  const [riskData, setRiskData] = useState([]);
  const [incidents, setIncidents] = useState([]);
  // ... more state

  return (
    <DisasterContext.Provider value={{ riskData, incidents }}>
      {children}
    </DisasterContext.Provider>
  );
};
```

### Step 4: Real-Time Updates

```javascript
// Add WebSocket connection for live data
useEffect(() => {
  const socket = io("http://your-server:3001");

  socket.on("evacuation-update", (data) => {
    setEvacuationCenters(data);
  });

  return () => socket.disconnect();
}, []);
```

---

## 📊 Data Models

### Risk Level Enum

```javascript
enum RiskLevel {
  CRITICAL = 'Critical',  // >= 80
  HIGH = 'High',          // 60-79
  MEDIUM = 'Medium',      // 40-59
  LOW = 'Low'             // < 40
}
```

### Response Status (Incident)

```javascript
enum VerificationStatus {
  VERIFIED = 'Verified',
  PENDING = 'Pending AI Verification',
  REJECTED = 'Requires Details'
}
```

### Evacuation Center Status

```javascript
enum CenterStatus {
  CRITICAL = 'CRITICAL',  // >= 90% occupancy
  GOOD = 'GOOD',          // < 65% occupancy
  FAIR = 'FAIR'           // 65-90% occupancy
}
```

---

## 🎨 Customization Guide

### Change Color Scheme

```javascript
// In each component, modify getRiskColor function:
const getRiskColor = (level) => {
  const colors = {
    Critical: "#YOUR_RED",
    High: "#YOUR_ORANGE",
    Medium: "#YOUR_YELLOW",
    Low: "#YOUR_GREEN",
  };
  return colors[level] || "#757575";
};
```

### Modify Chart Data

```javascript
// Replace mock data in useEffect:
useEffect(() => {
  // Before: const data = [{ week: "Week 1", ... }];
  // After: call your API
  fetchChartData().then(setChartData);
}, []);
```

### Adjust Thresholds

```javascript
// In PredictiveAnalytics.jsx
const criticalThreshold = 80; // Change this
const highThreshold = 60;
const mediumThreshold = 40;

// Usage:
const risk = 75;
if (risk >= criticalThreshold) {
  // Show as critical
}
```

---

## 🧪 Testing Setup

### Unit Test Example (Jest):

```javascript
// __tests__/PredictiveAnalytics.test.js
import { render, screen } from "@testing-library/react";
import PredictiveAnalytics from "../PredictiveAnalytics";

test("renders risk forecast chart", () => {
  render(<PredictiveAnalytics />);
  expect(screen.getByText(/📈 Risk Forecast/i)).toBeInTheDocument();
});
```

### Component Test (React Testing Library):

```javascript
test("displays vulnerable populations table", () => {
  render(<PredictiveAnalytics />);
  const table = screen.getByRole("table");
  expect(table).toBeInTheDocument();
});
```

---

## 🔒 Security Considerations

### 1. Authentication

```javascript
// Check auth before rendering sensitive data
const isAuthorized = localStorage.getItem("userRole") === "ADMIN";

if (!isAuthorized) {
  return <AccessDenied />;
}
```

### 2. Data Sanitization

```javascript
// Always sanitize user input
const sanitizeInput = (input) => {
  return DOMPurify.sanitize(input);
};
```

### 3. API Keys

```javascript
// Never expose API keys in frontend
// Use environment variables:
const API_BASE_URL = process.env.REACT_APP_API_URL;
```

---

## 🚀 Performance Optimization

### 1. Memoization

```javascript
const MemoizedComponent = React.memo(PredictiveAnalytics);
```

### 2. Lazy Loading

```javascript
const PredictiveAnalytics = lazy(
  () => import("../components/PredictiveAnalytics"),
);
```

### 3. Code Splitting (in Dashboard)

```javascript
<Suspense fallback={<CircularProgress />}>
  <PredictiveAnalytics />
</Suspense>
```

---

## 📱 Responsive Design

Components automatically adapt to:

- **xs:** 0px - Mobile phones
- **sm:** 600px - Tablets (portrait)
- **md:** 960px - Tablets (landscape)
- **lg:** 1280px - Desktops
- **xl:** 1920px - Large screens

Example breakpoint usage:

```javascript
sx={{
  display: "grid",
  gridTemplateColumns: {
    xs: "1fr",           // Mobile: 1 column
    sm: "1fr 1fr",       // Tablet: 2 columns
    md: "1fr 1fr 1fr",   // Desktop: 3 columns
    lg: "1fr 1fr 1fr 1fr" // Large: 4 columns
  }
}}
```

---

## 🐛 Debugging Tips

### Enable Console Logging

```javascript
// Add debug flag in component
const DEBUG = true;

if (DEBUG) console.log("Risk Data:", riskData);
```

### Use React DevTools

```
1. Install React Developer Tools extension
2. Open DevTools → Components tab
3. Inspect component props and state
```

### Check Props Validation

```javascript
import PropTypes from "prop-types";

Component.propTypes = {
  data: PropTypes.array.isRequired,
  onSubmit: PropTypes.func,
};
```

---

## 📋 Deployment Checklist

- [ ] Replace all mock data with API calls
- [ ] Add authentication checks
- [ ] Set up error handling and logging
- [ ] Configure environment variables
- [ ] Test on mobile devices
- [ ] Set up analytics tracking
- [ ] Configure CORS if needed
- [ ] Add loading skeletons
- [ ] Set up error boundaries
- [ ] Run Lighthouse audit
- [ ] Set up monitoring alerts
- [ ] Document API endpoints
- [ ] Create user documentation

---

## 📞 Support & Maintenance

### Regular Updates Needed:

- [ ] Update component libraries monthly
- [ ] Review security advisories weekly
- [ ] Monitor API rate limits
- [ ] Backup database daily
- [ ] Test disaster recovery monthly
- [ ] Review performance metrics weekly

### Common Issues & Solutions:

| Issue                      | Solution                                           |
| -------------------------- | -------------------------------------------------- |
| Charts not rendering       | Check Recharts installation, verify data structure |
| Tab navigation not working | Verify Tab onChange handler                        |
| API calls failing          | Check CORS, auth tokens, API URL                   |
| Performance slow           | Enable React.memo, code splitting                  |
| Memory leaks               | Clean up useEffect dependencies                    |

---

**Last Updated:** March 21, 2026
**Version:** 1.0.0
**Maintainer:** Development Team

For technical support: Contact backend team @ backend-support@example.com
