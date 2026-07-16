require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/auth");
const mediaRoutes = require("./routes/media");
const libraryRoutes = require("./routes/library");

const app = express();
const PORT = process.env.PORT || 5000;

// --- Middleware ----------------------------------------------------------
app.use(cors());
app.use(express.json());

// --- Routes ----------------------------------------------------------------
app.use("/api/auth", authRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/library", libraryRoutes);

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", service: "marquee-api" });
});

// --- Fallback error handler ------------------------------------------------
app.use((err, req, res, next) => {
  console.error("[server] unhandled error:", err.message);
  res.status(500).json({ error: "internal server error" });
});

// --- Boot --------------------------------------------------------------------
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`[server] CANON API listening on port ${PORT}`);
  });
});
