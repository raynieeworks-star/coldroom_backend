import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
    },

    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    amount: {
      type: Number,
      required: true,
      min: [0.01, "Payment amount must be greater than zero"],
    },

    method: {
      type: String,
      enum: ["card", "mobile_money", "bank_transfer"],
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "successful", "failed"],
      default: "pending",
    },

    transactionReference: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },

    paidAt: {
      type: Date,
      default: null,
    },

    failureReason: {
      type: String,
      default: null,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for faster payment retrieval
paymentSchema.index({ farmer: 1, createdAt: -1 });
paymentSchema.index({ booking: 1, createdAt: -1 });

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;