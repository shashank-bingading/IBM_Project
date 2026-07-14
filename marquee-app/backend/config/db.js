const mongoose = require("mongoose");

/**
 * connectDB
 * -----------------------------------------------------------------------
 * Establishes a pooled Mongoose connection and wires up event listeners
 * so transient network issues trigger automatic reconnect attempts
 * instead of crashing the process.
 * -----------------------------------------------------------------------
 */
const CONNECTION_OPTIONS = {
  maxPoolSize: 10,
  minPoolSize: 2,
  socketTimeoutMS: 45000,
  serverSelectionTimeoutMS: 5000,
};

const RECONNECT_DELAY_MS = 5000;

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, CONNECTION_OPTIONS);
    console.log(`[db] connected — pool size ${CONNECTION_OPTIONS.minPoolSize}-${CONNECTION_OPTIONS.maxPoolSize}`);
  } catch (err) {
    console.error("[db] initial connection failed:", err.message);
    scheduleReconnect();
  }
}

function scheduleReconnect() {
  console.log(`[db] retrying connection in ${RECONNECT_DELAY_MS / 1000}s...`);
  setTimeout(connectDB, RECONNECT_DELAY_MS);
}

// --- Connection lifecycle hooks -----------------------------------------

mongoose.connection.on("connected", () => {
  console.log("[db] mongoose connection established");
});

mongoose.connection.on("disconnected", () => {
  console.warn("[db] mongoose disconnected — attempting recovery");
  scheduleReconnect();
});

mongoose.connection.on("error", (err) => {
  console.error("[db] mongoose connection error:", err.message);
});

// Graceful shutdown
process.on("SIGINT", async () => {
  await mongoose.connection.close();
  console.log("[db] connection closed on app termination");
  process.exit(0);
});

module.exports = connectDB;
