require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const authRoutes = require("./routes/auth");
const caseRoutes = require("./routes/cases");
const analyzeRoutes = require("./routes/analyze");
const { authenticateToken } = require("./middleware/auth");

const app = express();
const PORT = process.env.PORT || 4000;

// ─── Security Middleware ───────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}));
app.use(express.json({ limit: "50mb" }));

// Rate limiting — protect the AI endpoint from abuse
const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,                   // 20 AI requests per window
  message: { error: "Too many requests. Please wait before analyzing more documents." },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: "Too many login attempts. Please try again later." },
});

// ─── Routes ───────────────────────────────────────────────────────
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/analyze", authenticateToken, aiLimiter, analyzeRoutes);
app.use("/api/cases", authenticateToken, caseRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", version: "1.0.0", service: "CaseFlow AI" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong. Please try again." });
});

app.listen(PORT, () => {
  console.log(`✅ CaseFlow AI backend running on port ${PORT}`);
});
