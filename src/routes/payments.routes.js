import { Router } from "express";

import {
  initiatePayment,
  verifyPayment,
  getPaymentById,
  getMyPayments,
  getPaymentHistory,
} from "../controllers/payments.controller.js";

const router = Router();

// Initiate a payment
router.post("/initiate", initiatePayment);

// Verify payment
router.post("/verify", verifyPayment);

// Get logged-in user's payments
router.get("/my-payments", getMyPayments);

// Get payment history
router.get("/history", getPaymentHistory);

// Get payment details
router.get("/:id", getPaymentById);

export default router;