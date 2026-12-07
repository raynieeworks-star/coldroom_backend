import {
  registerUser,
  verifyUserOtp,
  loginUser,
} from "../services/auth.service.js";

// Register a new user
export const register = async (req, res, next) => {
  try {
    const result = await registerUser(req.body);

    res.status(201).json({
      success: true,
      message: "Registration successful. Verify your OTP.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Verify OTP
export const verifyOtp = async (req, res, next) => {
  try {
    const result = await verifyUserOtp(req.body);

    res.status(200).json({
      success: true,
      message: "Account verified successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Login user
export const login = async (req, res, next) => {
  try {
    const result = await loginUser(req.body);

    res.status(200).json({
      success: true,
      message: "Login successful.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};