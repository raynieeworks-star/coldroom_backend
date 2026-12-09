import mongoose from "mongoose";

import User from "../models/User.js";
import Booking from "../models/Booking.js";
import Storage from "../models/storage.js"; 

// Get attendant profile
export const getAttendantProfile = async (req, res, next) => {
  try {
    const attendant = await User.findOne({
      _id: req.user.id,
      role: "attendant",
    }).select("-password");

    if (!attendant) {
      return res.status(404).json({
        success: false,
        message: "Attendant not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: attendant,
    });
  } catch (error) {
    next(error);
  }
};

// Update attendant profile
export const updateAttendantProfile = async (req, res, next) => {
  try {
    const attendant = await User.findOneAndUpdate(
      {
        _id: req.user.id,
        role: "attendant",
      },
      {
        $set: {
          name: req.body.name,
          phone: req.body.phone,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!attendant) {
      return res.status(404).json({
        success: false,
        message: "Attendant not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      data: attendant,
    });
  } catch (error) {
    next(error);
  }
};

// Get attendant dashboard
export const getAttendantDashboard = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      message: "Attendant dashboard retrieved successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// Check in produce
export const checkInProduce = async (req, res, next) => {
  try {
    const { bookingId, agreedQuantityKg, discrepancyNote } = req.body;

    if (!mongoose.isValidObjectId(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "A valid booking ID is required.",
      });
    }

    if (
      typeof agreedQuantityKg !== "number" ||
      !Number.isFinite(agreedQuantityKg) ||
      agreedQuantityKg <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Actual quantity must be greater than zero.",
      });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    if (booking.paymentStatus !== "paid") {
      return res.status(400).json({
        success: false,
        message: "Booking must be paid before check-in.",
      });
    }

    if (booking.lifecycleStatus !== "pending_payment") {
      return res.status(400).json({
        success: false,
        message: "This booking cannot be checked in.",
      });
    }

    const existingStorage = await Storage.findOne({
      booking: booking._id,
    });

    if (existingStorage) {
      return res.status(409).json({
        success: false,
        message: "Storage record already exists for this booking.",
      });
    }

    const discrepancyKg =
      agreedQuantityKg - booking.quantityKg;

    const checkinDetails = {
      agreedQuantityKg,
      discrepancyKg,
      discrepancyNote: discrepancyNote || undefined,
      at: new Date(),
      by: req.user.id,
    };

    booking.checkin = checkinDetails;
    booking.agreedQuantityKg = agreedQuantityKg;
    booking.lifecycleStatus = "checked_in";

    await booking.save();

    const storage = await Storage.create({
      booking: booking._id,
      facility: booking.facility,
      farmer: booking.farmer,
      quantityKg: agreedQuantityKg,
      status: "checked_in",
      checkin: checkinDetails,
    });

    res.status(201).json({
      success: true,
      message: "Produce checked in successfully.",
      data: {
        booking,
        storage,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Check out produce
export const checkoutProduce = async (req, res, next) => {
  try {
    const { bookingId } = req.body;
    if (!mongoose.isValidObjectId(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "A valid booking ID is required.",
      });
    }

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    if (booking.lifecycleStatus !== "checkout_requested") {
      return res.status(400).json({
        success: false,
        message: "Checkout has not been requested for this booking.",
      });
    }

    const storage = await Storage.findOne({
      booking: booking._id,
    });

    if (!storage) {
      return res.status(404).json({
        success: false,
        message: "Storage record not found.",
      });
    }

    if (storage.status !== "checkout_requested") {
      return res.status(400).json({
        success: false,
        message: "Storage is not ready for checkout.",
      });
    }

    const checkoutDetails = {
      at: new Date(),
      by: req.user.id,
    };

    booking.checkOut = checkoutDetails;
    booking.lifecycleStatus = "checked_out";

    storage.checkout = checkoutDetails;
    storage.status = "checked_out";

    await booking.save();
    await storage.save();

    res.status(200).json({
      success: true,
      message: "Produce checked out successfully.",
      data: {
        booking,
        storage,
      },
    });
  } catch (error) {
    next(error);
  }
};