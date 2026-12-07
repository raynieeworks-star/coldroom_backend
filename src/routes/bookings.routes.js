import { Router } from "express";

import {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  updateBookingStatus,
} from "../controllers/bookings.controller.js";

const router = Router();

// Create a booking
router.post("/", createBooking);

// Get all bookings belonging to the logged-in user
router.get("/my-bookings", getMyBookings);

// Get booking details
router.get("/:id", getBookingById);

// Cancel a booking
router.patch("/:id/cancel", cancelBooking);

// Update booking status
router.patch("/:id/status", updateBookingStatus);

export default router;