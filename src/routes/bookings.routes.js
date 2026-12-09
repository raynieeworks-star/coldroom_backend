import { Router } from "express";

import {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  updateBookingStatus,
} from "../controllers/bookings.controller.js";

import { authenticate } from "../middleware/auth.js";

const router = Router();

// Create a booking
router.post("/", authenticate, createBooking);

// Get all bookings belonging to the logged-in user
router.get("/my-bookings", authenticate, getMyBookings);

// Get booking details
router.get("/:id", authenticate, getBookingById);

// Cancel a booking
router.patch("/:id/cancel", authenticate, cancelBooking);

// Update booking status
router.patch("/:id/status", authenticate, updateBookingStatus);

export default router;