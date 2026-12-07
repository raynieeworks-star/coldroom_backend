import User from "../models/User.js";

// Get operator profile
export const getOperatorProfile = async (req, res, next) => {
  try {
    const operator = await User.findOne({
      _id: req.user.id,
      role: "operator",
    }).select("-password");

    if (!operator) {
      return res.status(404).json({
        success: false,
        message: "Operator not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: operator,
    });
  } catch (error) {
    next(error);
  }
};

// Update operator profile
export const updateOperatorProfile = async (req, res, next) => {
  try {
    const operator = await User.findOneAndUpdate(
      {
        _id: req.user.id,
        role: "operator",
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

    if (!operator) {
      return res.status(404).json({
        success: false,
        message: "Operator not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      data: operator,
    });
  } catch (error) {
    next(error);
  }
};

// Get operator dashboard
export const getOperatorDashboard = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      message: "Operator dashboard retrieved successfully.",
    });
  } catch (error) {
    next(error);
  }
};