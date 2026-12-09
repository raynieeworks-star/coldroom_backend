import mongoose from "mongoose";

import Booking from "../models/Booking.js";
import Facility from "../models/Facility.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// CREATE BOOKING
export const createBooking = async (userId, userRole, data) => {
  const {
    facility,
    produce,
    quantity,
    startDate,
    endDate,
  } = data;

  if (!["farmer", "trader"].includes(userRole)) {
    throw createError(
      "Only farmers and traders can create bookings.", 403);
  }

  if (!mongoose.isValidObjectId(facility)) {
    throw createError("Invalid facility ID.", 400);
  }

  const validQuantity =
    typeof quantity === "number" &&
    Number.isFinite(quantity) &&
    quantity > 0;
  if ( 
    typeof produce !== "string" || !produce.trim() || !validQuantity
  ) {
    throw createError("Provide valid produce and quantity.", 400);
  }

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (
    !startDate ||
    !endDate ||
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    start >= end
  ) {
    throw createError("Invalid booking dates.", 400);
  }

  const selectedFacility = await Facility.findById(facility);

  if (!selectedFacility) {
    throw createError("Facility not found.", 404);
  }

  const booking = await Booking.create({
    farmer: userId,
    facility: selectedFacility._id,
    produce,
    quantity,
    startDate: start,
    endDate: end,
    status: "pending",
  });

  return booking;
};

// GET MY BOOKINGS
export const getMyBookings = async (userId) => {
  return Booking.find({
    farmer: userId,
  })
    .populate("facility")
    .sort({ createdAt: -1 });
};

// GET ONE BOOKING
export const getBookingById = async (bookingId, userId, userRole) => {
  if (!mongoose.isValidObjectId(bookingId)) {
    throw createError("Invalid booking ID.", 400);
  }

  const booking = await Booking.findById(bookingId)
    .populate("facility");

  if (!booking) {
    throw createError("Booking not found.", 404);
  }

  const isFarmerOrTrader =
    booking.farmer.toString() === userId.toString();

  const isOperator =
    booking.facility?.operator?.toString() === userId.toString() &&
    userRole === "operator";

  if (!isFarmerOrTrader && !isOperator) {
    throw createError(
      "You are not authorized to view this booking.",
      403
    );
  }

  return booking;
};

// CANCEL BOOKING
export const cancelBooking = async (bookingId, userId) => {
  if (!mongoose.isValidObjectId(bookingId)) {
    throw createError("Invalid booking ID.", 400);
  }

  const booking = await Booking.findOne({
    _id: bookingId,
    farmer: userId,
  });

  if (!booking) {
    throw createError("Booking not found.", 404);
  }

  if (booking.status !== "pending") {
    throw createError(
      "Only pending bookings can be cancelled.",
      400
    );
  }

  booking.status = "cancelled";

  await booking.save();

  return booking;
};

// UPDATE BOOKING STATUS
export const updateBookingStatus = async (
  bookingId,
  userId,
  userRole,
  newStatus
) => {
  if (!mongoose.isValidObjectId(bookingId)) {
    throw createError("Invalid booking ID.", 400);
  }

  if (userRole !== "operator") {
    throw createError(
      "Only operators can update booking status.",
      403
    );
  }

  const allowedStatuses = ["confirmed", "rejected"];

  if (!allowedStatuses.includes(newStatus)) {
    throw createError("Invalid booking status.", 400);
  }

  const bookingId = req.params.id.trim();

  if (!/^[0-9a-fA-F]{24}$/.test(bookingId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid booking ID.",
    });
  }
  
  const booking = await Booking.findById(bookingId)
    .populate("facility");

  if (!booking) {
    throw createError("Booking not found.", 404);
  }

  const isFacilityOperator =
    booking.facility?.operator?.toString() === userId.toString();

  if (!isFacilityOperator) {
    throw createError(
      "You are not authorized to update this booking.",
      403
    );
  }

  if (booking.status !== "pending") {
    throw createError(
      "This booking can no longer be updated.",
      400
    );
  }

  booking.status = newStatus;

  await booking.save();

  return booking;
};