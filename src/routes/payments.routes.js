import { Router } from "express";

import {
  initiatePayment,
  verifyPayment,
  getPaymentById,
  getMyPayments,
  getPaymentHistory,
} from "../controllers/payments.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

// Initiate a payment
router.post("/initiate", authenticate, initiatePayment);

// Verify payment
router.post("/verify", authenticate, verifyPayment);

// Get logged-in user's payments
router.get("/my-payments", authenticate, getMyPayments);

// Get payment history
router.get("/history", authenticate, getPaymentHistory);

// Get payment details
router.get("/:id", authenticate, getPaymentById);

export default router;