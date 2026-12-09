import { Router } from "express";

import {
  initiatePayment,
  confirmPayment,
  getPaymentById,
  getMyPayments,
  getFacilityPaymentHistory,
} from "../controllers/payments.controller.js";

import { authenticate } from "../middleware/auth.js";

const router = Router();

// Initiate a payment
router.post("/initiate", authenticate, initiatePayment);

// Confirm payment
router.post("/:paymentId/confirm", authenticate, confirmPayment);

// Get logged-in user's payments
router.get("/my-payments", authenticate, getMyPayments);

// Get payment history
router.get("/history", authenticate, getFacilityPaymentHistory);

// Get payment details
router.get("/:paymentId", authenticate, getPaymentById);

export default router;