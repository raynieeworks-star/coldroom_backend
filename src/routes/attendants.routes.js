import { Router } from "express";

import {
  getAttendantProfile,
  updateAttendantProfile,
  getAttendantDashboard,
  checkInProduce,
  checkoutProduce,
} from "../controllers/attendants.controller.js";

const router = Router();

// Attendant profile
router.get("/profile", getAttendantProfile);
router.patch("/profile", updateAttendantProfile);

// Attendant dashboard
router.get("/dashboard", getAttendantDashboard);

// Produce operations
router.post("/check-in", checkInProduce);
router.post("/checkout", checkoutProduce);

export default router;