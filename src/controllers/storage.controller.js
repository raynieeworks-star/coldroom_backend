import Booking from "../models/Booking.js";
import Storage from "../models/Storage.js";

// Check in produce
export const checkInProduce = async (req, res, next) => {
  try {
    const { bookingId, receivedQuantity, condition, notes } = req.body;

    const booking = await Booking.findById(bookingId).populate("facility");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    if (req.user.role !== "attendant") {
        return res.status(403).json({
            success: false,
            message: "Only attendants can check in produce.",
        });
    }
    if (booking.status !== "confirmed") {
      return res.status(400).json({
        success: false,
        message: "Only confirmed bookings can be checked in.",
      });
    }

    //Prevent duplicate check-in
    const existingStorage = await Storage.findOne({ booking: bookingId });
    if (existingStorage) {
      return res.status(409).json({
        success: false,
        message: "Produce has already been checked in.",
      });
    }
    const storage = await Storage.create({
      booking: bookingId,
      farmer: booking.farmer,
      facility: booking.facility._id, receivedQuantity,
      condition,
      notes,
      checkedInBy: req.user.id,
      checkinDate: new Date(),
      status: "stored",
    });
    booking.status = "stored";
    await booking.save();

    res.status(201).json({
      success: true,
      message: "Produce checked in successfully.",
      data: storage,
    });
  } catch (error) {
    next(error);
  }
};

// Get all storage records for the logged-in user
export const getMyStorage = async (req, res, next) => {
  try {
    const storageRecords = await Storage.find({
      farmer: req.user.id,
    })
      .populate("facility")
      .populate("booking")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: storageRecords.length,
      data: storageRecords,
    });
  } catch (error) {
    next(error);
  }
};

// Get one storage record
export const getStorageById = async (req, res, next) => {
  try {
    const storage = await Storage.findOne({
      _id: req.params.id,
      farmer: req.user.id,
    })
      .populate("facility")
      .populate("booking");

    if (!storage) {
      return res.status(404).json({
        success: false,
        message: "Storage record not found.",
      });
    }
    res.status(200).json({
      success: true,
      data: storage,
    });
  } catch (error) {
    next(error);
  }
};

// Request storage extension
export const requestStorageExtension = async (req, res, next) => {
  try {
    const { newEndDate } = req.body;

    const storage = await Storage.findOne({
      _id: req.params.id,
      farmer: req.user.id,
      status: "stored",
    });

    if (!storage) {
      return res.status(404).json({
        success: false,
        message: "Storage record not found.",
      });
    }

    storage.extensionRequest = {
      newEndDate,
      status: "pending",
    };

    await storage.save();

    res.status(200).json({
      success: true,
      message: "Storage extension requested successfully.",
      data: storage,
    });
  } catch (error) {
    next(error);
  }
};
// Request checkout
export const requestCheckout = async (req, res, next) => {
  try {
    const storage = await Storage.findOne({
      _id: req.params.id,
      farmer: req.user.id,
      status: "stored",
    });

    if (!storage) {
      return res.status(404).json({
        success: false,
        message: "Storage record not found.",
      });
    }

    storage.checkoutStatus = "requested";
    await storage.save();

    res.status(200).json({
      success: true,
      message: "Checkout requested successfully.",
      data: storage,
    });
  } catch (error) {
    next(error);
  }
};

// Confirm checkout
export const confirmCheckout = async (req, res, next) => {
  try {
    const storage = await Storage.findById(req.params.id)
      .populate("facility");

    if (!storage) {
      return res.status(404).json({
        success: false,
        message: "Storage record not found.",
      });
    }

    if (req.user.role !== "attendant") {
      return res.status(403).json({
        success: false,
        message: "Only attendants can confirm checkout.",
      });
    }

    if (storage.checkoutStatus !== "requested") {
      return res.status(400).json({
        success: false,
        message: "Checkout has not been requested.",
      });
    }

    storage.checkoutStatus = "completed";
    storage.status = "completed";
    storage.checkoutDate = new Date();

    await storage.save();

    res.status(200).json({
      success: true,
      message: "Checkout confirmed successfully.",
      data: storage,
    });
  } catch (error) {
    next(error);
  }
};