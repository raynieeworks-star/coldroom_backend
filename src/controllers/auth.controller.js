import {
  registerUser,
  verifyUserOtp,
  resendUserOtp,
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
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required."
      });
    }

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

// Resend OTP
export const resendOtp = async (req, res, next) => {
  try {
    const result = await resendUserOtp(req.body);

    res.status(200).json({
      success: true,
      message: "A new OTP has been sent to your email address.",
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