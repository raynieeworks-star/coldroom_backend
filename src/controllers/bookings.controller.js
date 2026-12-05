import Booking from "../models/Booking.js";
import Facility from "../models/Facility.js";

// Create a booking
export const createBooking = async (req, res, next) => {
  try {
    const {
      facility,
      produce,
      quantity,
      startDate,
      endDate,
    } = req.body;

    // Check whether the facility exists
    const selectedFacility = await Facility.findById(facility);

    if (!selectedFacility) {
      return res.status(404).json({
        success: false,
        message: "Facility not found.",
      });
    }

    // Only farmers and traders can book storage
    if (!["farmer", "trader"].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to create bookings.",
      });
    }

    const booking = await Booking.create({
      farmer: req.user.id,
      facility,
      produce,
      quantity,
      startDate,
      endDate,
      status: "pending",
    });

    res.status(201).json({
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
    }).populate("facility");

    res.status(200).json({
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
      .populate("facility");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    const isFarmerOrTrader =
      booking.farmer.toString() === req.user.id;

    const isOperator =
      booking.facility.operator.toString() === req.user.id;

    if (!isFarmerOrTrader && !isOperator) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this booking.",
      });
    }

    res.status(200).json({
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

    if (booking.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending bookings can be cancelled.",
      });
    }

    booking.status = "cancelled";
    await booking.save();

    res.status(200).json({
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

    const allowedStatuses = ["confirmed", "rejected"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status.",
      });
    }

    const booking = await Booking.findById(req.params.id)
      .populate("facility");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    const isOperator =
      booking.facility.operator.toString() === req.user.id;

    if (!isOperator || req.user.role !== "operator") {
      return res.status(403).json({
        success: false,
        message: "Only the facility operator can update this booking.",
      });
    }

    if (booking.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This booking can no longer be updated.",
      });
    }

    booking.status = status;
    await booking.save();

    res.status(200).json({
      success: true,
      message: `Booking ${status} successfully.`,
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};