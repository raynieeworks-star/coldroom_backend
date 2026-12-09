import { Router } from "express";

import { authenticate, authorize } from "../middleware/auth.js";

import {
  getAttendantProfile,
  updateAttendantProfile,
  getAttendantDashboard,
  checkInProduce,
  checkoutProduce,
} from "../controllers/attendants.controller.js";


const router = Router();

router.use(authenticate, authorize("attendant"));

// Attendant profile
router.get("/profile", getAttendantProfile);
router.patch("/profile", updateAttendantProfile);

// Attendant dashboard
router.get("/dashboard", getAttendantDashboard);

// Produce operations
router.post("/check-in", checkInProduce);
router.post("/checkout", checkoutProduce);

export default router;