import mongoose from "mongoose";

import Booking from "../models/Booking.js";
import Storage from "../models/storage.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// CHECK IN PRODUCE
export const checkInProduce = async (
  userId,
  userRole,
  data
) => {
  const {
    bookingId,
    receivedQuantity,
    condition,
    notes,
  } = data;

  if (userRole !== "attendant") {
    throw createError(
      "Only attendants can check in produce.", 403 );
  }

  if (!mongoose.isValidObjectId(bookingId)) {
    throw createError("Invalid booking ID.", 400);
  }

  const validQuantity = typeof receivedQuantity === "number" && Number.isFinite(receivedQuantity) && 
    receivedQuantity > 0;
  if (!validQuantity) {
    throw createError("Provide a valid received quantity.", 400);
  }

  const booking = await Booking.findById(bookingId)
    .populate("facility");

  if (!booking) {
    throw createError("Booking not found.", 404);
  }

  if (!booking.facility) {
    throw createError("Facility not found.", 404);
  }

  if (booking.status !== "confirmed") {
    throw createError(
      "Only confirmed bookings can be checked in.", 400);
  }
  if (receivedQuantity > booking.quantity) {
    throw createError(
      "Received quantity cannot exceed booked quantity.", 400);
  }
  const existingStorage = await Storage.findOne({
    booking: bookingId,
  });

  if (existingStorage) {
    throw createError(
      "Produce has already been checked in.", 409);
  }

  // Ensure the attendant belongs to the facility
  // This requires the User model to have a facility field.
  const User = mongoose.model("User");
  const attendant = await User.findOne({
    _id: userId,
    role: "attendant",
    facility: booking.facility._id,
  });

  if (!attendant) {
    throw createError(
      "You are not assigned to this facility.", 403 );
  }

  const storage = await Storage.create({
    booking: bookingId,
    farmer: booking.farmer,
    facility: booking.facility._id,
    receivedQuantity, condition, notes,
    checkedInBy: userId,
    checkInDate: new Date(),
    status: "stored",
  });

  booking.status = "stored";
  await booking.save();

  return storage;
};

// GET MY STORAGE RECORDS
export const getMyStorage = async (userId) => {
  return Storage.find({
    farmer: userId,
  })
    .populate("facility")
    .populate("booking")
    .sort({ createdAt: -1 });
};

// GET ONE STORAGE RECORD
export const getStorageById = async (storageId, userId) => {
  if (!mongoose.isValidObjectId(storageId)) {
    throw createError("Invalid storage ID.", 400);
  }

  const storage = await Storage.findOne({
    _id: storageId,
    farmer: userId,
  })
    .populate("facility")
    .populate("booking");

  if (!storage) {
    throw createError("Storage record not found.", 404);
  }

  return storage;
};

// REQUEST STORAGE EXTENSION
export const requestStorageExtension = async (
  storageId,
  userId,
  newEndDate
) => {
  if (!mongoose.isValidObjectId(storageId)) {
    throw createError("Invalid storage ID.", 400);
  }

  const endDate = new Date(newEndDate);

  if (!newEndDate || Number.isNaN(endDate.getTime())) {
    throw createError("Provide a valid extension date.", 400);
  }

  const storage = await Storage.findOne({
    _id: storageId,
    farmer: userId,
    status: "stored",
  }).populate9("booking");

  if (!storage.booking) {
    throw createError("Associated booking not found.", 404);
  }

  if (endDate <= storage.booking.endDate) {
    throw createError(
      "The new end date must be later than the original end date.", 400);
  }

  storage.extensionRequest = {
    newEndDate: endDate,
    status: "pending",
  };

  await storage.save();

  return storage;
};

// REQUEST CHECKOUT
export const requestCheckout = async (storageId, userId) => {
  if (!mongoose.isValidObjectId(storageId)) {
    throw createError("Invalid storage ID.", 400);
  }

  const storage = await Storage.findOne({
    _id: storageId,
    farmer: userId,
    status: "stored",
  });

  if (!storage) {
    throw createError("Storage record not found.", 404);
  }

  if (storage.checkoutStatus === "requested") {
    throw createError(
      "Checkout has already been requested.", 409);
  }

  storage.checkoutStatus = "requested";

  await storage.save();

  return storage;
};

// CONFIRM CHECKOUT
export const confirmCheckout = async (
  storageId,
  userId,
  userRole
) => {
  if (userRole !== "attendant") {
    throw createError(
      "Only attendants can confirm checkout.", 403);
  }

  if (!mongoose.isValidObjectId(storageId)) {
    throw createError("Invalid storage ID.", 400);
  }

  const storage = await Storage.findById(storageId)
    .populate("facility");

  if (!storage) {
    throw createError("Storage record not found.", 404);
  }

  // Ensure the attendant belongs to this facility
  const User = mongoose.model("User");
  const attendant = await User.findOne({
    _id: userId,
    role: "attendant",
    facility: storage.facility._id,
  });

  if (!attendant) {
    throw createError(
      "You are not assigned to this facility.", 403);
  }

  if (storage.checkoutStatus !== "requested") {
    throw createError(
      "Checkout has not been requested.", 400);
  }

  storage.checkoutStatus = "completed";
  storage.status = "completed";
  storage.checkoutDate = new Date();

  await storage.save();

  return storage;
};