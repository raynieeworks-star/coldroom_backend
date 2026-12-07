import User from "../models/User.js";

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