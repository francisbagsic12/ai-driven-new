# 🔧 Troubleshooting & FAQ

## Common Issues & Solutions

### 1. **Dashboard tabs not displaying correctly**

**Symptom:** Tabs appear but content doesn't show

**Solution:**

```javascript
// Verify TabPanel component is exported
// Check that value={tabValue} is correctly passed
// Ensure all TabPanel index values match tab order (0-7)

// Debug: Add console.logs
console.log("Current tab:", tabValue);
```

**Check:**

- [ ] All 8 components are imported
- [ ] TabPanel component is defined
- [ ] Tab indices are 0-7
- [ ] onClick handlers are connected

---

### 2. **Charts not rendering (Recharts)**

**Symptom:** Chart containers appear empty

**Solutions:**

```bash
# Install missing dependency
npm install recharts

# Verify data structure
// Your data should look like:
const data = [
  { name: 'Item1', value: 100 },
  { name: 'Item2', value: 200 }
];

# Check ResponsiveContainer parent width
// ResponsiveContainer needs a defined parent width
<Box sx={{ width: '100%' }}>
  <ResponsiveContainer width="100%" height={300}>
    <BarChart data={data}>
      {/* ... */}
    </BarChart>
  </ResponsiveContainer>
</Box>
```

**Debug Steps:**

1. Open browser DevTools → Console
2. Check for any JavaScript errors
3. Verify data array is not empty
4. Check Recharts data keys match chart dataKey prop

---

### 3. **Styling/Layout issues**

**Symptom:** Components appear misaligned or colors are wrong

**Solution:**

```javascript
// Check Material-UI version
npm list @mui/material

// Verify sx prop syntax
sx={{
  display: "flex",        // CSS property: camelCase
  flexDirection: "column",
  backgroundColor: "#f5f5f5"  // CSS property: camelCase
}}

// Not: style="display: flex" (wrong)
// Use: sx={{display: "flex"}} (correct)
```

**Common Issues:**

- [ ] CssBaseline not imported
- [ ] Theme provider missing
- [ ] Conflicting CSS from other files
- [ ] Box vs div confusion

---

### 4. **Components slow to load**

**Symptom:** Dashboard takes long time to open, tabs lag

**Solutions:**

```javascript
// 1. Add React.memo for memoization
const PredictiveAnalytics = React.memo(() => {
  // component code
});

// 2. Use useCallback for event handlers
const handleSubmit = useCallback((data) => {
  // process
}, []);

// 3. Defer non-critical renders
import { startTransition } from "react";

startTransition(() => {
  setTabValue(newValue);
});
```

**Optimization Checklist:**

- [ ] Remove unused imports
- [ ] Use lazy loading for components
- [ ] Minimize re-renders with useMemo
- [ ] Optimize image sizes
- [ ] Enable code splitting

---

### 5. **API Integration Issues**

**Symptom:** Mock data shows but real data won't load

**Solution:**

```javascript
// Check network tab in DevTools
// Verify API endpoint URL:
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3001";

// Add proper error handling
useEffect(() => {
  const fetchData = async () => {
    try {
      const response = await fetch(`${API_URL}/api/endpoint`);
      if (!response.ok) throw new Error("Network error");
      const data = await response.json();
      setData(data);
    } catch (error) {
      console.error("Fetch error:", error);
      // Show error to user
    }
  };

  fetchData();
}, []);
```

**Debugging Steps:**

1. Open DevTools → Network tab
2. Check API request status code
3. Verify response format matches expected data
4. Check CORS headers if cross-origin
5. Test API endpoint directly in Postman/curl

---

### 6. **Dialog/Modal not closing**

**Symptom:** Dialog opens but close button doesn't work

**Solution:**

```javascript
const [open, setOpen] = useState(false);

// Ensure proper close handler
<Dialog open={open} onClose={() => setOpen(false)}>
  {/* content */}
  <Button onClick={() => setOpen(false)}>Close</Button>
</Dialog>;

// Common mistake - using wrong state variable:
// ❌ onClick={() => setDialogOpen(false)} // Wrong variable
// ✅ onClick={() => setOpen(false)} // Correct
```

---

### 7. **Table data not updating**

**Symptom:** Table shows stale data

**Solution:**

```javascript
// Add dependency array to useEffect
useEffect(() => {
  fetchTableData();
}, []); // Empty = runs once on mount

// For real-time updates:
useEffect(() => {
  const interval = setInterval(() => {
    fetchTableData(); // Refresh every 5 seconds
  }, 5000);

  return () => clearInterval(interval); // Cleanup
}, []);
```

---

### 8. **Mobile responsive issues**

**Symptom:** Layout breaks on mobile devices

**Solution:**

```javascript
// Use proper responsive breakpoints:
sx={{
  display: "grid",
  gridTemplateColumns: {
    xs: "1fr",           // Mobile
    sm: "1fr 1fr",       // Tablet
    md: "1fr 1fr 1fr",   // Desktop
  }
}}

// Test in DevTools:
1. Open DevTools (F12)
2. Click responsive design mode (Ctrl+Shift+M)
3. Test different screen sizes
4. Check orientation (portrait/landscape)
```

**Mobile Checklist:**

- [ ] Use correct breakpoint values (xs, sm, md, lg, xl)
- [ ] Test on actual mobile device
- [ ] Verify touch-friendly button sizes (min 44px)
- [ ] Check text readability at small sizes
- [ ] Ensure proper padding on mobile

---

### 9. **Console showing warnings**

**Symptom:** Yellow/orange messages in browser console

**Solution:**

```javascript
// Common warning: Missing key in list
// ❌ .map((item, index) => <div key={index}>)
// ✅ .map((item) => <div key={item.id}>)

// Warning: State update in unmounted component
// Fix: Clean up in useEffect
useEffect(() => {
  let mounted = true;

  fetchData().then((data) => {
    if (mounted) setData(data);
  });

  return () => {
    mounted = false;
  }; // Cleanup
}, []);

// Warning: Missing dependency in useEffect
// Add all used variables to dependency array:
useEffect(() => {
  console.log(myVar); // Add myVar to deps
}, [myVar]); // ✅ Fixed
```

---

### 10. **Permission/Auth errors**

**Symptom:** Access denied or 401/403 errors

**Solution:**

```javascript
// Check authentication token
useEffect(() => {
  const token = localStorage.getItem("auth_token");
  if (!token) {
    // Redirect to login
    window.location.href = "/login";
  }
}, []);

// Add token to API requests
const response = await fetch(url, {
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
});

// Check user role for feature access
const userRole = localStorage.getItem("userRole");
if (userRole !== "ADMIN") {
  return <AccessDenied />;
}
```

---

## Performance Diagnostics

### Command Line Tests:

```bash
# Check bundle size
npm run build
ls -lh build/

# Performance audit
npx lighthouse https://your-app.com

# Dependency vulnerabilities
npm audit

# Unused dependencies
npm ls --depth=0
```

### Browser DevTools:

**Performance Tab:**

1. Click Record
2. Interact with app
3. Stop recording
4. Look for red bars (long tasks)

**Memory Tab:**

1. Take heap snapshot
2. Use app for a minute
3. Take another snapshot
4. Compare - should be similar

---

## Quick Fix Commands

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# Update all dependencies
npm update

# Update specific package
npm update recharts

# Check for outdated packages
npm outdated

# Run development server with verbose logging
DEBUG=* npm run dev

# Kill port if already in use (for Linux/Mac)
lsof -ti:3000 | xargs kill -9

# Kill port if already in use (for Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

---

## FAQ

**Q: Why is my chart showing "undefined"?**
A: Check that your data array keys match the dataKey prop in the chart element.

**Q: How do I clear the browser cache?**
A: Hard refresh: Ctrl+Shift+R (Windows/Linux) or Cmd+Shift+R (Mac)

**Q: Can I use a different UI library instead of Material-UI?**
A: Yes, but you'd need to rewrite components. Material-UI is recommended for admin dashboards.

**Q: How do I add more tabs?**
A: Add new component, update tabs array, add TabPanel, increment max index number.

**Q: Why is my response taking too long?**
A: Check API performance, add pagination, enable caching, optimize database queries.

**Q: How do I debug the Decision Support System logic?**
A: Add console.logs to see input data and scoring calculations.

**Q: Can I export charts as images?**
A: Yes, use a library like html2canvas or add export buttons.

**Q: How do I connect to a real database?**
A: Replace fetch calls with proper API endpoints that connect to your backend database.

---

## Getting Help

**Resources:**

- Material-UI Docs: https://mui.com
- Recharts Docs: https://recharts.org
- React Docs: https://react.dev
- React Router: https://reactrouter.com

**When creating issue/asking for help, include:**

- [ ] Error message (full stack trace)
- [ ] Steps to reproduce
- [ ] Expected vs actual result
- [ ] Browser/OS/Node version
- [ ] Screenshot if visual issue

---

**Last Update:** March 21, 2026
**Version:** 1.0
