import cors from "cors";
import express from "express";
import { authenticate } from "./middleware/auth.middleware.js";
import authRoutes from "./routes/auth.routes.js";
import customerRoutes from "./routes/customer.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import invoiceRoutes from "./routes/invoice.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import orderRoutes from "./routes/order.routes.js";
import workerRoutes from "./routes/worker.routes.js";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

const app = express();
const frontendUrls = (process.env.FRONTEND_URL || "http://localhost:5173")
  .split(",")
  .map((url) => url.trim());

function requireOwner(req, res, next) {
  if (req.user.role !== "owner") {
    return res.status(403).json({ message: "Access denied" });
  }

  next();
}

app.use(cors({ origin: frontendUrls, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(helmet());

app.get("/", (req, res) => {
  res.json({ name: "WashMate API", status: "active" });
});

app.get("/health", (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;

  res.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? "healthy" : "unhealthy",
    database: databaseConnected ? "connected" : "disconnected",
  });
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

app.use("/api/auth", authRoutes, authLimiter);
app.use("/api/orders", authenticate, orderRoutes);
app.use("/api/customers", authenticate, customerRoutes);
app.use("/api/invoices", authenticate, invoiceRoutes);
app.use("/api/notifications", authenticate, requireOwner, notificationRoutes);
app.use("/api/workers", authenticate, requireOwner, workerRoutes);
app.use("/api/dashboard", authenticate, requireOwner, dashboardRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: "Invalid request data" });
  }

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON body" });
  }

  if (error.code === 11000) {
    return res
      .status(409)
      .json({ message: "A record with these details already exists" });
  }

  res.status(500).json({ message: "Internal server error" });
});

export default app;
