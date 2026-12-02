
require("dotenv").config();

const express = require("express");
const path = require("path");
const { analyseCRT } = require("./crt");

const app = express();

const PORT = process.env.PORT || 3000;

app.disable("x-powered-by");
app.use(express.json({ limit: "20kb" }));

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  next();
});

// Serve the application
app.use(express.static(path.join(__dirname)));

// Robot state
let robot = {
  running: false,
  mode: "demo",
  instrument: "XAUUSD",
  strategy: "CRT",
  riskPercent: 1,
  brokerConnected: false,
  executionEnabled: false,
  lastSignal: "WAIT"
};

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    application: "Gold CRT Robot",
    version: "1.0.0",
    server: "online",
    tradingEngine: "not connected",
    brokerConnected: false,
    executionEnabled: false
  });
});

// Robot status
app.get("/api/status", (req, res) => {
  res.json(robot);
});

// Select account mode
app.post("/api/account/mode", (req, res) => {
  const { mode } = req.body;

  if (!["demo", "live"].includes(mode)) {
    return res.status(400).json({
      success: false,
      message: "Choose demo or live."
    });
  }

  if (robot.running) {
    return res.status(409).json({
      success: false,
      message: "Stop the robot before changing account mode."
    });
  }

  robot.mode = mode;

  res.json({
    success: true,
    accountMode: robot.mode
  });
});

// Start scanner
app.post("/api/robot/start", (req, res) => {
  if (robot.running) {
    return res.json({
      success: true,
      message: "Robot is already running."
    });
  }

  robot.running = true;

  res.json({
    success: true,
    message: "Scanner activated.",
    executionEnabled: false,
    note: "Market data and broker integration are still required."
  });
});

// Stop scanner
app.post("/api/robot/stop", (req, res) => {
  robot.running = false;

  res.json({
    success: true,
    message: "Robot stopped.",
    executionEnabled: false
  });
});

// Analyse supplied candle data
app.post("/api/analyse", (req, res) => {
  try {
    const { candles } = req.body;

    if (!Array.isArray(candles) || candles.length < 3) {
      return res.status(400).json({
        success: false,
        message: "At least three candles are required."
      });
    }

    const valid = candles.every(c =>
      c &&
      ["open", "high", "low", "close"].every(
        key => Number.isFinite(c[key])
      ) &&
      c.high >= Math.max(c.open, c.close, c.low) &&
      c.low <= Math.min(c.open, c.close, c.high)
    );

    if (!valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid candle data."
      });
    }

    const result = analyseCRT(candles);

    robot.lastSignal = result.signal;

    res.json({
      success: true,
      instrument: "XAUUSD",
      strategy: "CRT",
      ...result
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Analysis failed."
    });
  }
});

// Unknown API routes
app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found."
  });
});

// Start server
const server = app.listen(PORT, "0.0.0.0", () => {
  console.log("--------------------------------");
  console.log("GOLD CRT ROBOT");
  console.log("SERVER ONLINE");
  console.log(`PORT: ${PORT}`);
  console.log("--------------------------------");
});

// Graceful shutdown
process.on("SIGTERM", () => {
  robot.running = false;
  server.close(() => process.exit(0));
});
