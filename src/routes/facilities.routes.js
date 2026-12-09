import { Router } from "express";

import {
  searchFacilities,
  getAllFacilities,
  createFacility,
  getFacilityById,
  updateFacility,
  deleteFacility,
  getFacilityAvailability,
} from "../controllers/facilities.controller.js";

import { authenticate } from "../middleware/auth.js";
import { authorize } from "../middleware/authorize.js";

const router = Router();

// Search facilities
router.get("/search", searchFacilities);

// Get all facilities
router.get("/", getAllFacilities);

// Register a new facility
router.post("/", authenticate, authorize("operator"), createFacility);

// Get facility details
router.get("/:id", getFacilityById);

// Update facility details
router.patch("/:id", authenticate, authorize("operator"), updateFacility);

// Delete a facility
router.delete("/:id", authenticate, authorize("operator"), deleteFacility);

// Check facility availability
router.get("/:id/availability", getFacilityAvailability);

export default router;