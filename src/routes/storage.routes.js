import { Router } from "express";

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
router.post("/check-in", checkInProduce);

// Get all storage records
router.get("/", getAllStorageRecords);

// Get storage belonging to the logged-in user
router.get("/my-storage", getMyStorage);

// Get a specific storage record
router.get("/:id", getStorageById);

// Request storage extension
router.patch("/:id/extend", requestStorageExtension);

// Request produce checkout
router.post("/:id/checkout", requestCheckout);

// Confirm produce checkout
router.patch("/:id/confirm-checkout", confirmCheckout);

export default router;