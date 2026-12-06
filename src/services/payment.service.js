import mongoose from "mongoose";

import Payment from "../models/Payment.js";
import Booking from "../models/Booking.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// INITIATE PAYMENT
export const initiatePayment = async (userId, data) => {
  const { bookingId, amount, method } = data;

  if (!mongoose.isValidObjectId(bookingId)) {
    throw createError("Invalid booking ID.", 400);
  }

  const validAmount =
    typeof amount === "number" &&
    Number.isFinite(amount) &&
    amount > 0;

  if (!validAmount) {
    throw createError("Invalid payment amount.", 400);
  }

  if (!method || typeof method !== "string") {
    throw createError("Provide a valid payment method.", 400);
  }

  const booking = await Booking.findOne({
    _id: bookingId,
    farmer: userId,
  });

  if (!booking) {
    throw createError("Booking not found.", 404);
  }

  if (booking.status !== "confirmed") {
    throw createError(
      "Only confirmed bookings can be paid for.",
      400
    );
  }

  const successfulPayment = await Payment.findOne({
    booking: bookingId,
    status: "successful",
  });

  if (successfulPayment) {
    throw createError(
      "This booking has already been paid for.",
      409
    );
  }

  const existingPayment = await Payment.findOne({
    booking: bookingId,
    status: "pending",
  });

  if (existingPayment) {
    throw createError(
      "A pending payment already exists for this booking.",
      409
    );
  }

  const payment = await Payment.create({
    booking: bookingId,
    farmer: userId,
    amount,
    method,
    status: "pending",
  });

  return {
    payment,
    message: "Payment initiated successfully.",
  };
};

// SIMULATE PAYMENT VERIFICATION
export const verifyPayment = async (
  paymentId,
  userId,
  outcome
) => {
  if (!mongoose.isValidObjectId(paymentId)) {
    throw createError("Invalid payment ID.", 400);
  }

  if (!["successful", "failed"].includes(outcome)) {
    throw createError("Invalid payment outcome.", 400);
  }

  const payment = await Payment.findOne({
    _id: paymentId,
    farmer: userId,
  });

  if (!payment) {
    throw createError("Payment not found.", 404);
  }

  if (payment.status !== "pending") {
    throw createError(
      "This payment has already been processed.",
      400
    );
  }

  // Development-only simulation.
  // No real financial transaction takes place.
  payment.status = outcome;

  await payment.save();

  return {
    payment,
    message:
      outcome === "successful"
        ? "Simulated payment completed successfully."
        : "Simulated payment failed.",
  };
};

// GET PAYMENT BY ID
export const getPaymentById = async (
  paymentId,
  userId
) => {
  if (!mongoose.isValidObjectId(paymentId)) {
    throw createError("Invalid payment ID.", 400);
  }

  const payment = await Payment.findOne({
    _id: paymentId,
    farmer: userId,
  }).populate("booking");

  if (!payment) {
    throw createError("Payment not found.", 404);
  }

  return payment;
};

// GET MY PAYMENTS
export const getMyPayments = async (userId) => {
  return Payment.find({
    farmer: userId,
  })
    .populate("booking")
    .sort({ createdAt: -1 });
};

// GET PAYMENT HISTORY
export const getPaymentHistory = async (userId) => {
  return Payment.find({
    farmer: userId,
    status: {
      $in: ["successful", "failed"],
    },
  })
    .populate("booking")
    .sort({ createdAt: -1 });
};