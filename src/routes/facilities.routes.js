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

const router = Router();

// Search facilities
router.get("/search", searchFacilities);

// Get all facilities
router.get("/", getAllFacilities);

// Register a new facility
router.post("/", createFacility);

// Get facility details
router.get("/:id", getFacilityById);

// Update facility details
router.patch("/:id", updateFacility);

// Delete a facility
router.delete("/:id", deleteFacility);

// Check facility availability
router.get("/:id/availability", getFacilityAvailability);

export default router;