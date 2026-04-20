import {
  Box,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  List,
  ListItem,
  Divider,
  Avatar,
  Chip,
  CircularProgress,
} from "@mui/material";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import PersonIcon from "@mui/icons-material/Person";

// Risk level + barangays (same as before)
const riskBarangays = {
  High: [
    "Pulong Bahay",
    "Sta Clara",
    "Sto Cristo",
    "San Alejandro",
    "Ilog Baliwag",
  ],
  Medium: ["San Andres 1", "San Andres 2", "Barangay I", "Sto Tomas Feria"],
  Low: [
    "San Miguel",
    "San Manuel",
    "Barangay II",
    "Dulong Bayan",
    "Bertese",
    "Sta Rita",
    "Dona Lucia",
  ],
};

const barangayData = {
  "Barangay I": {
    population: 1589,
    households: 447,
    families: 484,
    "4Ps": 379,
    soloParent: 7,
    seniorCitizen: 219,
    pwd: 39,
  },
  "Barangay II": {
    population: 822,
    households: 233,
    families: 254,
    "4Ps": 51,
    soloParent: 2,
    seniorCitizen: 96,
    pwd: 30,
  },
  Bertese: {
    population: 5985,
    households: 1611,
    families: 1695,
    "4Ps": 1510,
    soloParent: 14,
    seniorCitizen: 495,
    pwd: 102,
  },
  "Dona Lucia": {
    population: 2669,
    households: 681,
    families: 810,
    "4Ps": 420,
    soloParent: 9,
    seniorCitizen: 365,
    pwd: 68,
  },
  "Dulong Bayan": {
    population: 5284,
    households: 1380,
    families: 1453,
    "4Ps": 953,
    soloParent: 18,
    seniorCitizen: 385,
    pwd: 150,
  },
  "Ilog Baliwag": {
    population: 4108,
    households: 1084,
    families: 1178,
    "4Ps": 1035,
    soloParent: 25,
    seniorCitizen: 395,
    pwd: 63,
  },
  "Pulong Bahay": {
    population: 2117,
    households: 570,
    families: 603,
    "4Ps": 741,
    soloParent: 5,
    seniorCitizen: 213,
    pwd: 46,
  },
  "San Alejandro": {
    population: 3714,
    households: 1012,
    families: 1036,
    "4Ps": 957,
    soloParent: 10,
    seniorCitizen: 368,
    pwd: 78,
  },
  "San Andres 1": {
    population: 2527,
    households: 659,
    families: 781,
    "4Ps": 685,
    soloParent: 5,
    seniorCitizen: 235,
    pwd: 49,
  },
  "San Andres 2": {
    population: 2041,
    households: 492,
    families: 501,
    "4Ps": 670,
    soloParent: 1,
    seniorCitizen: 171,
    pwd: 37,
  },
  "San Manuel": {
    population: 2810,
    households: 588,
    families: 623,
    "4Ps": 443,
    soloParent: 12,
    seniorCitizen: 317,
    pwd: 41,
  },
  "San Miguel": {
    population: 3275,
    households: 812,
    families: 882,
    "4Ps": 965,
    soloParent: 3,
    seniorCitizen: 197,
    pwd: 70,
  },
  "Sta Clara": {
    population: 2771,
    households: 678,
    families: 769,
    "4Ps": 564,
    soloParent: 19,
    seniorCitizen: 325,
    pwd: 61,
  },
  "Sta Rita": {
    population: 4540,
    households: 1222,
    families: 1332,
    "4Ps": 1172,
    soloParent: 28,
    seniorCitizen: 366,
    pwd: 103,
  },
  "Sto Cristo": {
    population: 1383,
    households: 357,
    families: 384,
    "4Ps": 377,
    soloParent: 6,
    seniorCitizen: 98,
    pwd: 43,
  },
  "Sto Tomas Feria": {
    population: 2552,
    households: 732,
    families: 741,
    "4Ps": 720,
    soloParent: 8,
    seniorCitizen: 228,
    pwd: 86,
  },
};

// AI Response Engine (same logic, slightly improved formatting)
const generateAIResponse = (query) => {
  const lowerQuery = query.toLowerCase().trim();
  const mentionedBrgy = Object.keys(barangayData).find((b) =>
    lowerQuery.includes(b.toLowerCase()),
  );

  if (lowerQuery.includes("high risk") || lowerQuery.includes("high-risk")) {
    return `⚠️ High Risk Barangays (Priority Evacuation Areas)\n\n• ${riskBarangays.High.join(
      "\n• ",
    )}\n\nThese areas are most vulnerable to flooding and disasters.`;
  }

  if (lowerQuery.includes("medium risk")) {
    return `🟡 Medium Risk Barangays\n\n• ${riskBarangays.Medium.join("\n• ")}`;
  }

  if (lowerQuery.includes("low risk") || lowerQuery.includes("safe")) {
    return `🟢 Low Risk (Safer) Barangays\n\n• ${riskBarangays.Low.join(
      "\n• ",
    )}`;
  }

  if (mentionedBrgy) {
    const d = barangayData[mentionedBrgy];
    const pop = d.population.toLocaleString();
    const insight =
      d.population > 4000
        ? "High population density – needs robust evacuation plan"
        : d.population > 2000
          ? "Medium density – monitor vulnerable groups"
          : "Low density – easier to manage";

    return (
      `📊 **${mentionedBrgy}**\n\n` +
      `👥 Population: **${pop}**\n` +
      `🏘️ Households: **${d.households.toLocaleString()}**\n` +
      `👨‍👩‍👧 Families: **${d.families.toLocaleString()}**\n` +
      `🎯 4Ps: **${d["4Ps"].toLocaleString()}**\n` +
      `👴 Seniors: **${d.seniorCitizen.toLocaleString()}**\n` +
      `♿ PWD: **${d.pwd.toLocaleString()}**\n\n` +
      `💡 **Insight**: ${insight}`
    );
  }

  if (lowerQuery.includes("total population")) {
    const total = Object.values(barangayData)
      .reduce((s, b) => s + b.population, 0)
      .toLocaleString();
    return `🌍 **Total Population** of all barangays: **${total} residents**`;
  }

  if (lowerQuery.includes("pwd")) {
    const total = Object.values(barangayData)
      .reduce((s, b) => s + b.pwd, 0)
      .toLocaleString();
    return `♿ Total Persons with Disability: **${total}**\n\nThey require priority during evacuations.`;
  }

  if (lowerQuery.includes("senior") || lowerQuery.includes("elderly")) {
    const total = Object.values(barangayData)
      .reduce((s, b) => s + b.seniorCitizen, 0)
      .toLocaleString();
    return `👴 Total Senior Citizens: **${total}**\n\nSpecial assistance needed in emergencies.`;
  }

  return (
    `👋 Hello! I'm your Barangay AI Assistant.\n\nYou can ask me:\n` +
    `• High risk barangays?\n` +
    `• Population sa Bertese?\n` +
    `• Ilan ang seniors sa Sta Rita?\n` +
    `• Safe areas?\n` +
    `• Total PWD count?`
  );
};

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "Hello! I'm your Barangay AI Assistant. Ask me about population, risk levels, vulnerable groups, or any barangay.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg = input.trim();
    setMessages((prev) => [...prev, { sender: "user", text: userMsg }]);
    setInput("");
    setLoading(true);

    setTimeout(() => {
      const response = generateAIResponse(userMsg);
      setMessages((prev) => [...prev, { sender: "ai", text: response }]);
      setLoading(false);
    }, 1000);
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg, #e0e7ff 0%, #c3dafe 50%, #a3bffa 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: { xs: 2, sm: 3 },
        fontFamily: "'Roboto', sans-serif",
      }}
    >
      <Card
        component={motion.div}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        sx={{
          width: "100%",
          maxWidth: 680,
          height: { xs: "90vh", md: "85vh" },
          borderRadius: { xs: 4, md: 5 },
          overflow: "hidden",
          boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
          bgcolor: "rgba(255, 255, 255, 0.92)",
          backdropFilter: "blur(12px)",
          border: "1px solid rgba(255,255,255,0.3)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <Box
          sx={{
            bgcolor: "linear-gradient(135deg, #1e3a8a, #3b82f6)",
            color: "white",
            p: { xs: 2.5, md: 3.5 },
            textAlign: "center",
          }}
        >
          <Typography variant="h4" fontWeight="bold" sx={{ mb: 1 }}>
            Barangay AI Assistant
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.95, fontWeight: 500 }}>
            Real-time insights on population, risk, and vulnerable groups
          </Typography>
        </Box>

        {/* Chat Area */}
        <CardContent
          sx={{
            flex: 1,
            overflowY: "auto",
            p: { xs: 2, md: 3 },
            bgcolor: "#f8fafc",
          }}
        >
          <List>
            <AnimatePresence>
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  <ListItem
                    sx={{
                      justifyContent:
                        msg.sender === "user" ? "flex-end" : "flex-start",
                      mb: 2.5,
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        gap: 1.5,
                        alignItems: "flex-start",
                        maxWidth: "85%",
                      }}
                    >
                      {msg.sender === "ai" && (
                        <Avatar
                          sx={{ bgcolor: "#3b82f6", width: 42, height: 42 }}
                        >
                          <SmartToyIcon />
                        </Avatar>
                      )}

                      <Box
                        sx={{
                          bgcolor: msg.sender === "user" ? "#3b82f6" : "white",
                          color:
                            msg.sender === "user" ? "white" : "text.primary",
                          borderRadius: 3,
                          p: { xs: 2, md: 2.5 },
                          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                          border:
                            msg.sender === "ai" ? "1px solid #e2e8f0" : "none",
                        }}
                      >
                        <Typography
                          variant="body1"
                          sx={{
                            whiteSpace: "pre-wrap",
                            fontSize: { xs: "1rem", md: "1.05rem" },
                            lineHeight: 1.6,
                          }}
                        >
                          {msg.text}
                        </Typography>
                      </Box>

                      {msg.sender === "user" && (
                        <Avatar
                          sx={{ bgcolor: "#10b981", width: 42, height: 42 }}
                        >
                          <PersonIcon />
                        </Avatar>
                      )}
                    </Box>
                  </ListItem>
                </motion.div>
              ))}
            </AnimatePresence>

            {loading && (
              <ListItem>
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 2, ml: 7 }}
                >
                  <CircularProgress size={24} thickness={5} />
                  <Typography color="text.secondary" fontStyle="italic">
                    Analyzing your question...
                  </Typography>
                </Box>
              </ListItem>
            )}
          </List>
        </CardContent>

        <Divider />

        {/* Input Area */}
        <Box sx={{ p: { xs: 2, md: 3 }, bgcolor: "white" }}>
          <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
            <TextField
              fullWidth
              variant="outlined"
              placeholder="Ask about population, risk areas, seniors, PWD..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) =>
                e.key === "Enter" && !e.shiftKey && handleSend()
              }
              disabled={loading}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 3,
                  bgcolor: "#f1f5f9",
                },
              }}
            />
            <Button
              variant="contained"
              size="large"
              onClick={handleSend}
              disabled={!input.trim() || loading}
              sx={{
                px: 5,
                py: 1.8,
                borderRadius: 3,
                fontWeight: "bold",
                boxShadow: 4,
                bgcolor: "#3b82f6",
                "&:hover": { bgcolor: "#2563eb", boxShadow: 8 },
              }}
            >
              Send
            </Button>
          </Box>

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ mt: 2, display: "block", textAlign: "center" }}
          >
            Powered by local barangay data • For community safety and planning
          </Typography>
        </Box>
      </Card>
    </Box>
  );
}
