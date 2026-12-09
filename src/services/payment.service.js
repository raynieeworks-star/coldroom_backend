import mongoose from "mongoose";

import Payment from "../models/payment.js";
import Booking from "../models/booking.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// INITIATE PAYMENT
export const initiatePayment = async (userId, userRole, data) => {
  const { bookingId, method, amount, transactionReference } = data;

  if (!mongoose.Types.ObjectId.isValid(bookingId)) {
    throw createError("Invalid booking ID.", 400);
  }

  if (
    typeof amount !== "number" ||
    !Number.isInteger(amount) ||
    amount <= 0
  ) {
    throw createError("Provide a valid payment amount in kobo.", 400);
  }

  const allowedMethods = ["card", "mobile_money", "bank_transfer"];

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

  if (amount > booking.outstandingFees) {
    throw createError("Payment exceeds the outstanding booking balance.", 400);
  }

  const payment = await Payment.create({
    booking: booking._id,
    farmer: booking.farmer,
    amount,
    method,
    transactionReference,
    status: "pending",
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

  if (userRole !== "operator") {
    throw createError("Only an operator can confirm payments.", 403);
  }

  const payment = await Payment.findById(paymentId);

  if (!payment) {
    throw createError("Payment not found.", 404);
  }

  if (payment.status !== "pending") {
    throw createError("Only pending payments can be confirmed.", 400);
  }

  const booking = await Booking.findById(payment.booking)
    .populate("facility");

  if (!booking) {
    throw createError("Associated booking not found.", 404);
  }

  if (booking.facility.operator.toString() !== userId.toString()) {
    throw createError(
      "Only the facility operator can confirm this payment.",
      403
    );
  }

  if (payment.amount > booking.outstandingFees) {
    throw createError("Payment exceeds the outstanding booking balance.", 400);
  }

  booking.outstandingFees -= payment.amount;

  if (booking.outstandingFees === 0) {
    booking.paymentStatus = "paid";
  }

  payment.status = "successful";
  payment.paidAt = new Date();

  await booking.save();
  await payment.save();

  return {
    message: "Payment confirmed successfully.",
    payment,
    outstandingFees: booking.outstandingFees,
    paymentStatus: booking.paymentStatus,
  };
};

// GET PAYMENT BY ID
export const getPaymentById = async (paymentId, userId, userRole) => {
  if (!mongoose.Types.ObjectId.isValid(paymentId)) {
    throw createError("Invalid payment ID.", 400);
  }

  const payment = await Payment.findById(paymentId)
    .populate("booking")
    .populate("farmer", "name email phone");

  if (!payment) {
    throw createError("Payment not found.", 404);
  }

  const booking = await Booking.findById(payment.booking._id)
    .populate("facility");

  const isOwner =
    payment.farmer._id.toString() === userId.toString();

  const isOperator =
    userRole === "operator" &&
    booking.facility.operator.toString() === userId.toString();

  if (!isOwner && !isOperator) {
    throw createError("You are not allowed to view this payment.", 403);
  }

  return payment;
};

// GET MY PAYMENTS
export const getMyPayments = async (userId) => {
  return Payment.find({ farmer: userId })
    .populate("booking")
    .sort({ createdAt: -1 });
};

// GET FACILITY PAYMENT HISTORY
export const getFacilityPaymentHistory = async (userId) => {
  const Facility = mongoose.model("Facility");

  const facilities = await Facility.find({
    operator: userId,
  }).select("_id");

  const facilityIds = facilities.map((facility) => facility._id);

  const bookings = await Booking.find({
    facility: { $in: facilityIds },
  }).select("_id");

  const bookingIds = bookings.map((booking) => booking._id);

  return Payment.find({
    booking: { $in: bookingIds },
  })
    .populate("booking")
    .populate("farmer", "name email")
    .sort({ createdAt: -1 });
};