const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const createUserRoutes = require("./routes/userRoutes");

const createApp = ({
  userRepository,
  frontendOrigin = "*",
  rateLimitMax = 20,
  whatsappGroupLink = "",
  whatsappNumber = "",
  whatsappDefaultText = "",
  serveFrontend = false,
} = {}) => {
  const app = express();

  const allowedOrigins =
    frontendOrigin === "*"
      ? []
      : frontendOrigin
          .split(",")
          .map((origin) => origin.trim())
          .filter(Boolean);

  const corsOptions = {
    origin(origin, callback) {
      if (!origin || frontendOrigin === "*" || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("Origin not allowed by CORS"));
    },
    methods: ["GET", "POST", "OPTIONS"],
  };

  const submitLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: rateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many requests. Please try again in a few minutes.",
    },
  });

  app.use(
    helmet({
      contentSecurityPolicy: false,
    })
  );
  app.use(cors(corsOptions));
  app.use(express.json({ limit: "10kb" }));
  app.use(express.urlencoded({ extended: false, limit: "10kb" }));

  app.get("/api/health", (req, res) => {
    res.status(200).json({
      success: true,
      message: "API is healthy",
    });
  });

  app.use("/api/submit", submitLimiter);
  app.use(
    "/api",
    createUserRoutes({
      userRepository,
      whatsappGroupLink,
      whatsappNumber,
      whatsappDefaultText,
    })
  );

  if (serveFrontend) {
    const frontendPath = path.join(__dirname, "..", "frontend");

    app.use(express.static(frontendPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(frontendPath, "index.html"));
    });
  }

  app.use((err, req, res, next) => {
    if (err.message === "Origin not allowed by CORS") {
      res.status(403).json({
        success: false,
        message: "Request blocked by CORS policy.",
      });
      return;
    }

    if (err.type === "entity.parse.failed") {
      res.status(400).json({
        success: false,
        message: "Invalid JSON payload.",
      });
      return;
    }

    console.error(err);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  });

  return app;
};

module.exports = createApp;
