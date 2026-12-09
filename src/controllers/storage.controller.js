import Booking from "../models/booking.js";
import Storage from "../models/storage.js";

// Check in produce
export const checkInProduce = async (req, res, next) => {
  try {
    const { bookingId, receivedQuantity, notes } = req.body;

    if (req.user.role !== "attendant") {
      return res.status(403).json({
        success: false,
        message: "Only attendants can check in produce.",
      });
    }
console.log("Check-in user:", req.user)
    if (
      !bookingId ||
      !Number.isFinite(Number(receivedQuantity)) ||
      Number(receivedQuantity) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide a booking ID and valid received quantity.",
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

    if (booking.approvalStatus !== "confirmed") {
      return res.status(400).json({
        success: false,
        message: "Only confirmed bookings can be checked in.",
      });
    }

    if (booking.bookingStatus === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cancelled bookings cannot be checked in.",
      });
    }

    const existingStorage = await Storage.findOne({
      booking: bookingId,
    });

    if (existingStorage) {
      return res.status(409).json({
        success: false,
        message: "Produce has already been checked in.",
      });
    }

    const actualQuantity = Number(receivedQuantity);
    const discrepancyKg = actualQuantity - booking.quantityKg;

    const storage = await Storage.create({
      booking: booking._id,
      farmer: booking.farmer,
      facility: booking.facility._id,
      quantityKg: booking.quantityKg,
      status: "checked_in",
      checkin: {
        at: new Date(),
        by: req.user.id,
        agreedQuantityKg: actualQuantity,
        discrepancyKg,
        discrepancyNote: notes || "",
      },
    });

    booking.bookingStatus = "checked_in";
    booking.lifecycleStatus = "checked_in";

    await booking.save();

    return res.status(201).json({
      success: true,
      message: "Produce checked in successfully.",
      data: storage,
    });
  } catch (error) {
    next(error);
  }
};


// Get all storage records for the logged-in farmer
export const getMyStorage = async (req, res, next) => {
  try {
    const storageRecords = await Storage.find({
      farmer: req.user.id,
    })
      .populate("facility")
      .populate("booking")
      .sort({ createdAt: -1 });

    return res.status(200).json({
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

    return res.status(200).json({
      success: true,
      data: storage,
    });
  } catch (error) {
    next(error);
  }
};


// Get all storage records (attendant)
export const getAllStorageRecords = async (req, res, next) => {
  try {
    if (req.user.role !== "attendant") {
      return res.status(403).json({
        success: false,
        message: "Only attendants can view all storage records.",
      });
    }

    const storageRecords = await Storage.find()
      .populate("facility")
      .populate("booking")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: storageRecords.length,
      data: storageRecords,
    });
  } catch (error) {
    next(error);
  }
};


// Request storage extension
export const requestStorageExtension = async (req, res, next) => {
  try {
    const { newEndDate } = req.body;

    if (!newEndDate || isNaN(Date.parse(newEndDate))) {
      return res.status(400).json({
        success: false,
        message: "Provide a valid new end date.",
      });
    }

    const requestedDate = new Date(newEndDate);

    const storage = await Storage.findOne({
      _id: req.params.id,
      farmer: req.user.id,
      status: "checked_in",
    });

    if (!storage) {
      return res.status(404).json({
        success: false,
        message: "Storage record not found.",
      });
    }

    const booking = await Booking.findById(storage.booking);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Associated booking not found.",
      });
    }

    if (requestedDate <= booking.endDate) {
      return res.status(400).json({
        success: false,
        message: "New end date must be later than the current booking end date.",
      });
    }

    if (storage.extensionRequest?.status === "pending") {
      return res.status(400).json({
        success: false,
        message: "An extension request is already pending.",
      });
    }

    storage.extensionRequest = {
      newEndDate: requestedDate,
      status: "pending",
      requestedAt: new Date(),
    };

    await storage.save();

    return res.status(200).json({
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
      status: "checked_in",
    });

    if (!storage) {
      return res.status(404).json({
        success: false,
        message: "Active storage record not found.",
      });
    }

    storage.status = "checkout_requested";
    await storage.save();

    const booking = await Booking.findById(storage.booking);

    if (booking) {
      booking.bookingStatus = "checkout_requested";
      booking.lifecycleStatus = "checkout_requested";
      await booking.save();
    }

    return res.status(200).json({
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
    if (req.user.role !== "attendant") {
      return res.status(403).json({
        success: false,
        message: "Only attendants can confirm checkout.",
      });
    }

    const storage = await Storage.findById(req.params.id);

    if (!storage) {
      return res.status(404).json({
        success: false,
        message: "Storage record not found.",
      });
    }

    if (storage.status !== "checkout_requested") {
      return res.status(400).json({
        success: false,
        message: "Checkout has not been requested.",
      });
    }

    storage.status = "checked_out";

    storage.checkout = {
      at: new Date(),
      by: req.user.id,
    };

    await storage.save();

    const booking = await Booking.findById(storage.booking);

    if (booking) {
      booking.bookingStatus = "checked_out";
      booking.lifecycleStatus = "checked_out";
      await booking.save();
    }

    return res.status(200).json({
      success: true,
      message: "Checkout confirmed successfully.",
      data: storage,
    });
  } catch (error) {
    next(error);
  }
};