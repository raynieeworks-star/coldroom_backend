import { Router } from "express";

import authRoutes from "./auth.routes.js";
import operatorsRoutes from "./operators.routes.js";
import attendantsRoutes from "./attendants.routes.js";
import facilitiesRoutes from "./facilities.routes.js";
import bookingsRoutes from "./bookings.routes.js";
import storageRoutes from "./storage.routes.js";
import paymentsRoutes from "./payments.routes.js";
import notificationsRoutes from "./notifications.routes.js";
import lookupRoutes from "./lookup.routes.js";

const router = Router();

// Mount application routes
router.use("/auth", authRoutes);
router.use("/operators", operatorsRoutes);
router.use("/attendants", attendantsRoutes);
router.use("/facilities", facilitiesRoutes);
router.use("/bookings", bookingsRoutes);
router.use("/storage", storageRoutes);
router.use("/payments", paymentsRoutes);
router.use("/notifications", notificationsRoutes);
router.use("/lookup", lookupRoutes);

export default router;