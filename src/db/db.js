import mongoose from "mongoose";
import { config } from "../config/config.js";

// Connect to MongoDB
const connectDB = async () => {
  try {
    if (!config.databaseUrl) {
      throw new Error("DATABASE_URL is missing from environment variables.");
    }

    await mongoose.connect(config.databaseUrl);

    console.log("MongoDB connected successfully.");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }
};

export default connectDB;