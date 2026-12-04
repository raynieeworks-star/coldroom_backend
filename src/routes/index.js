import { Router } from "express";

import authRoutes from "./auth.routes.js";
import operatorRoutes from "./operators.routes.js";
import attendantRoutes from "./attendants.routes.js";
import facilityRoutes from "./facilities.routes.js";
import bookingRoutes from "./bookings.routes.js";
import storageRoutes from "./storage.routes.js";
import paymentRoutes from "./payments.routes.js";
import notificationRoutes from "./notifications.routes.js";
import lookupRoutes from "./lookups.routes.js";

const router = Router();

// Mount application routes
router.use("/auth", authRoutes);
router.use("/operators", operatorRoutes);
router.use("/attendants", attendantRoutes);
router.use("/facilities", facilityRoutes);
router.use("/bookings", bookingRoutes);
router.use("/storage", storageRoutes);
router.use("/payments", paymentRoutes);
router.use("/notifications", notificationRoutes);
router.use("/lookups", lookupRoutes);

export default router;