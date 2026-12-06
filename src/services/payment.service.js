import mongoose from "mongoose";

import Payment from "../models/Payment.js";
import Booking from "../models/Booking.js";
import Storage from "../models/Storage.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// INITIATE PAYMENT RECORD
export const initiatePayment = async (userId, userRole, data) => {
  const { bookingId, storageId, method, amount, transactionReference } = data;

  if (!mongoose.Types.ObjectId.isValid(bookingId)) {
    throw createError("Invalid booking ID.", 400);
  }

  if (
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    throw createError("Provide a valid payment amount.", 400);
  }

  const allowedMethods = ["cash", "bank_transfer", "test_gateway"];

  if (!allowedMethods.includes(method)) {
    throw createError("Invalid payment method.", 400);
  }

  if (!["farmer", "trader", "operator"].includes(userRole)) {
    throw createError("You are not allowed to create payment records.", 403);
  }

  const booking = await Booking.findById(bookingId);

  if (!booking) {
    throw createError("Booking not found.", 404);
  }

  if (
    ["farmer", "trader"].includes(userRole) &&
    booking.farmer.toString() !== userId.toString()
  ) {
    throw createError("You can only pay for your own booking.", 403);
  }

  let storage = null;

  if (storageId) {
    if (!mongoose.Types.ObjectId.isValid(storageId)) {
      throw createError("Invalid storage ID.", 400);
    }

    storage = await Storage.findById(storageId);

    if (!storage || storage.booking.toString() !== bookingId.toString()) {
      throw createError("Storage record not found for this booking.", 404);
    }
  }

  const payment = await Payment.create({
    booking: bookingId,
    storage: storage?._id,
    farmer: booking.farmer,
    facility: booking.facility,
    amount,
    method,
    transactionReference,
    status: "pending",
    recordedBy: userId,
  });

  return {
    message: "Payment record created successfully.",
    payment,
  };
};

// CONFIRM PAYMENT
export const confirmPayment = async (paymentId, userId, userRole) => {
  if (!mongoose.Types.ObjectId.isValid(paymentId)) {
    throw createError("Invalid payment ID.", 400);
  }

  if (!["operator"].includes(userRole)) {
    throw createError("Only an operator can confirm payments.", 403);
  }

  const payment = await Payment.findById(paymentId);

  if (!payment) {
    throw createError("Payment not found.", 404);
  }

  if (payment.status !== "pending") {
    throw createError("Only pending payments can be confirmed.", 400);
  }

  payment.status = "confirmed";
  payment.verifiedBy = userId;
  payment.paidAt = new Date();

  await payment.save();

  return {
    message: "Payment confirmed successfully.",
    payment,
  };
};

// GET PAYMENT BY ID
export const getPaymentById = async (paymentId, userId, userRole) => {
  if (!mongoose.Types.ObjectId.isValid(paymentId)) {
    throw createError("Invalid payment ID.", 400);
  }

  const payment = await Payment.findById(paymentId)
    .populate("booking")
    .populate("storage")
    .populate("farmer", "name email phone")
    .populate("facility");

  if (!payment) {
    throw createError("Payment not found.", 404);
  }

  const isOwner = payment.farmer._id.toString() === userId.toString();
  const isOperator =
    userRole === "operator" &&
    payment.facility.operator?.toString() === userId.toString();

  if (!isOwner && !isOperator) {
    throw createError("You are not allowed to view this payment.", 403);
  }

  return payment;
};

// GET MY PAYMENTS
export const getMyPayments = async (userId) => {
  return await Payment.find({ farmer: userId })
    .populate("booking")
    .populate("storage")
    .populate("facility")
    .sort({ createdAt: -1 });
};

// GET FACILITY PAYMENT HISTORY
export const getFacilityPaymentHistory = async (userId) => {
  const facilities = await mongoose.model("Facility").find({
    operator: userId,
  }).select("_id");

  const facilityIds = facilities.map((facility) => facility._id);

  return await Payment.find({ facility: { $in: facilityIds } })
    .populate("booking")
    .populate("farmer", "name email")
    .sort({ createdAt: -1 });
};