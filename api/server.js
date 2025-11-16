import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import process from "process";
import { ENV } from "./config/env.js";
import { connectRedis } from "./lib/redis.js";
import Database from "./db/db.js";
import mountRoutes from "./routes/index.js";
import swaggerUI from "swagger-ui-express";
import { swaggerSpecs } from "./config/swaggerConfig.js";
import { corsOptions, securityHeaders, generalLimiter } from "./middlewares/security.middleware.js";
import { errorHandler, notFound } from "./middlewares/error.middleware.js";

const db = new Database();
const app = express();

// Security middleware
app.use(securityHeaders);
app.use(cors(corsOptions));
app.use(
  helmet({
    contentSecurityPolicy: ENV.NODE_ENV === "production" ? undefined : false,
    crossOriginEmbedderPolicy: false,
  })
);

// Rate limiting
app.use(generalLimiter);

// Body parsing and logging
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

// Logging (only in development)
if (ENV.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.use("/api-docs", swaggerUI.serve, swaggerUI.setup(swaggerSpecs));

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: ENV.NODE_ENV,
  });
});

mountRoutes(app);

// Error handling middleware (must be last)
app.use(notFound);
app.use(errorHandler);

async function startServer() {
  try {
    // eslint-disable-next-line no-console
    console.log("Baglantilar kuruluyor...");

    await db.connectDB(ENV.MONGO_URI);

    await connectRedis();

    app.listen(ENV.PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`Server starting in ${ENV.PORT}`);
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.log("Error in starting Server:", err.message);
    process.exit(1);
  }
}

startServer();
