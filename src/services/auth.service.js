import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../models/User.js";
import { sendOtpEmail } from "./email.service.js";

// Reusable error helper
const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Remove private information before returning a user
const sanitizeUser = (user) => {
  const userData = user.toObject();

  delete userData.password;
  delete userData.verificationCode;
  delete userData.verificationCodeExpires;

  return userData;
};

// Generate a six-digit OTP
const generateOtp = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

// Hash the OTP before storing it
const hashOtp = (otp) => {
  return crypto.createHash("sha256").update(otp).digest("hex");
};

// Generate JWT
const generateToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw createError("JWT_SECRET is not configured.", 500);
  }

  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    }
  );
};

// REGISTER USER
export const registerUser = async ({
  name,
  email,
  phone,
  password,
  role,
}) => {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedPhone = phone.trim();

  const allowedRoles = [
    "farmer",
    "trader",
    "operator",
    "attendant",
  ];

  if (!allowedRoles.includes(role)) {
    throw createError("Invalid user role.", 400);
  }

  const existingUser = await User.findOne({
    $or: [
      { email: normalizedEmail },
      { phone: normalizedPhone },
    ],
  });

  if (existingUser) {
    throw createError(
      "An account with this email or phone number already exists.",
      409
    );
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const otp = generateOtp();

  const user = await User.create({
    name,
    email: normalizedEmail,
    phone: normalizedPhone,
    password: hashedPassword,
    role,
    status: "pending",
    isVerified: false,
    verificationCode: hashOtp(otp),
    verificationCodeExpires: new Date(Date.now() + 10 * 60 * 1000),
  });

  try {
    await sendOtpEmail({
      email: user.email,
      name: user.name,
      otp,
    });
  } catch (error) {
    await User.findByIdAndDelete(user._id);
    throw error;
  }

  return {
    user: sanitizeUser(user),
    message: "OTP sent to your email address.",
  };
};

// VERIFY OTP
export const verifyUserOtp = async ({ email, otp }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({
    email: normalizedEmail,
  }).select("+verificationCode +verificationCodeExpires");

  if (!user) {
    throw createError("User not found.", 404);
  }

  if (user.isVerified) {
    throw createError("Account is already verified.", 400);
  }

  if (
    !user.verificationCodeExpires ||
    user.verificationCodeExpires < new Date()
  ) {
    throw createError("OTP has expired. Request a new one.", 400);
  }

  if (hashOtp(otp) !== user.verificationCode) {
    throw createError("Incorrect OTP.", 400);
  }

  user.isVerified = true;
  user.status = "verified";
  user.verificationCode = undefined;
  user.verificationCodeExpires = undefined;

  await user.save();

  return {
    user: sanitizeUser(user),
  };
};

// LOGIN USER
export const loginUser = async ({ identifier, password }) => {
  const normalizedIdentifier = identifier.trim();

  const searchIdentifier = normalizedIdentifier.includes("@")
    ? normalizedIdentifier.toLowerCase()
    : normalizedIdentifier;

  const user = await User.findOne({
    $or: [
      { email: searchIdentifier },
      { phone: searchIdentifier },
    ],
  }).select("+password");

  if (!user) {
    throw createError("Invalid login credentials.", 401);
  }

  const passwordMatches = await bcrypt.compare(
    password,
    user.password
  );

  if (!passwordMatches) {
    throw createError("Invalid login credentials.", 401);
  }

  if (!user.isVerified) {
    throw createError("Please verify your account first.", 403);
  }

  if (["rejected", "suspended"].includes(user.status)) {
    throw createError("Your account cannot access the platform.", 403);
  }

  const token = generateToken(user);

  return {
    user: sanitizeUser(user),
    token,
  };
};