import express from "express";
import cors from "cors";
import morgan from "morgan";
import { notFound, errorHandler } from "./middleware/errors.js";

// Import route files
import authRoutes from "./routes/auth.routes.js";
import facilitiesRoutes from "./routes/facilities.routes.js";
import bookingsRoutes from "./routes/bookings.routes.js";
import storageRoutes from "./routes/storage.routes.js";
import paymentsRoutes from "./routes/payments.routes.js";
import notificationsRoutes from "./routes/notifications.routes.js";
import operatorsRoutes from "./routes/operators.routes.js";
import attendantsRoutes from "./routes/attendants.routes.js";
import lookupRoutes from "./routes/lookup.routes.js";

const app = express();

// GLOBAL MIDDLEWARE
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

// HEALTH CHECK
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "ICE VAULT API is running.",
  });
});

// API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/facilities", facilitiesRoutes);
app.use("/api/bookings", bookingsRoutes);
app.use("/api/storage", storageRoutes);
app.use("/api/payments", paymentsRoutes);
app.use("/api/notifications", notificationsRoutes);
app.use("/api/operators", operatorsRoutes);
app.use("/api/attendants", attendantsRoutes);
app.use("/api/lookup", lookupRoutes);
app.use(notFound);
app.use(errorHandler);
// Export application
export default app;
