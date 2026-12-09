import { Router } from "express";
import { authenticate } from "../middleware/auth.js";

import {
  checkInProduce,
  getAllStorageRecords,
  getStorageById,
  getMyStorage,
  requestStorageExtension,
  requestCheckout,
  confirmCheckout,
} from "../controllers/storage.controller.js";

const router = Router();

// Check in produce
router.post("/check-in", authenticate, checkInProduce);

// Get all storage records
router.get("/", authenticate, getAllStorageRecords);

// Get storage belonging to the logged-in user
router.get("/my-storage", authenticate, getMyStorage);

// Get a specific storage record
router.get("/:id", authenticate, getStorageById);

// Request storage extension
router.patch("/:id/extend", authenticate, requestStorageExtension);

// Request produce checkout
router.post("/:id/checkout", authenticate, requestCheckout);

// Confirm produce checkout
router.patch("/:id/confirm-checkout", authenticate, confirmCheckout);

export default router;