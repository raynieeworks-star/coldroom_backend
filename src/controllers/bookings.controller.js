import { randomUUID } from "node:crypto";

import Booking from "../models/Booking.js";
import Facility from "../models/Facility.js";

// Create a booking
export const createBooking = async (req, res, next) => {
  try {
    // 1. Get booking details from request body
    const {
      facility,
      produce: productType,
      quantity: quantityKg,
      startDate,
      endDate,
    } = req.body;

    // 2. Validate required fields
    if (
      !facility ||
      !productType ||
      !Number.isFinite(quantityKg) ||
      quantityKg <= 0 ||
      !startDate ||
      !endDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide all required booking details.",
      });
    }

    // 3. Only farmers and traders can book storage
    if (!["farmer", "trader"].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to create bookings.",
      });
    }

    // 4. Validate booking dates
    const bookingStart = new Date(startDate);
    const bookingEnd = new Date(endDate);

    if (
      isNaN(bookingStart.getTime()) ||
      isNaN(bookingEnd.getTime()) ||
      bookingStart < new Date() ||
      bookingEnd <= bookingStart
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking dates.",
      });
    }

    // 5. Check whether the facility exists
    const selectedFacility = await Facility.findById(facility);

    if (!selectedFacility) {
      return res.status(404).json({
        success: false,
        message: "Facility not found.",
      });
    }

    // 6. Check facility availability
    if (!selectedFacility.isAvailable) {
      return res.status(400).json({
        success: false,
        message: "This facility is currently unavailable.",
      });
    }

    // 7. Calculate booking duration in days
    const millisecondsPerDay = 24 * 60 * 60 * 1000;

    const numberOfDays = Math.ceil(
      (bookingEnd - bookingStart) / millisecondsPerDay
    );

    // 8. Calculate total amount in kobo
    const totalAmount = Math.round(
      quantityKg *
      selectedFacility.priceperKgperDay *
      numberOfDays
    );

    if (!Number.isSafeInteger(totalAmount) || totalAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking amount calculated.",
      });
    }

    // 9. Create booking
    const booking = await Booking.create({
      reference: `IV-${randomUUID()}`,
      farmer: req.user.id,
      facility: selectedFacility._id,
      productType,
      quantityKg,
      startDate: bookingStart,
      endDate: bookingEnd,
      totalAmount,
      outstandingFees: totalAmount,
      paymentStatus: "pending",
      bookingStatus: "pending_payment",
      lifecycleStatus: "pending_payment",
    });

    // 10. Return successful response
    return res.status(201).json({
      success: true,
      message: "Booking created successfully.",
      data: booking,
    });

  } catch (error) {
    next(error);
  }
};

// Get bookings belonging to the logged-in user
export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({
      farmer: req.user.id,
    })
      .populate("facility")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

// Get a specific booking
export const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("facility")
      .populate("farmer", "name email phone");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    const isOwner =
      booking.farmer._id.toString() === req.user.id;

    const isOperator =
      req.user.role === "operator" &&
      booking.facility.operator.toString() === req.user.id;

    if (!isOwner && !isOperator) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this booking.",
      });
    }

    return res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

// Cancel a booking
export const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      farmer: req.user.id,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    if (booking.bookingStatus !== "pending_payment") {
      return res.status(400).json({
        success: false,
        message: "Only pending bookings can be cancelled.",
      });
    }

    booking.bookingStatus = "cancelled";
    booking.lifecycleStatus = "cancelled";

    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully.",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

// Confirm or reject a booking
export const updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!["confirmed", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status.",
      });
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
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    if (
      req.user.role !== "operator" ||
      booking.facility.operator.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this booking.",
      });
    }

    if (booking.approvalStatus !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending approval requests can be updated.",
      });
    }

    booking.approvalStatus = status;

    if (status === "rejected") {
      booking.bookingStatus = "cancelled";
      booking.lifecycleStatus = "cancelled";
    }

    await booking.save();

    return res.status(200).json({
      success: true,
      message: `Booking ${status} successfully.`,
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};