import {
  initiatePayment,
  verifyPayment,
  getPaymentById,
  getMyPayments,
  getPaymentHistory,
} from "../services/payment.service.js";

// INITIATE PAYMENT
export const createPayment = async (req, res, next) => {
  try {
    const result = await initiatePayment(
      req.user._id,
      req.body
    );

    return res.status(201).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// VERIFY SIMULATED PAYMENT
export const processPayment = async (req, res, next) => {
  try {
    const { outcome } = req.body;

    const result = await verifyPayment(
      req.params.paymentId,
      req.user._id,
      outcome
    );

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// GET PAYMENT BY ID
export const fetchPaymentById = async (req, res, next) => {
  try {
    const payment = await getPaymentById(
      req.params.paymentId,
      req.user._id
    );

    return res.status(200).json({
      success: true,
      payment,
    });
  } catch (error) {
    next(error);
  }
};

// GET MY PAYMENTS
export const fetchMyPayments = async (req, res, next) => {
  try {
    const payments = await getMyPayments(req.user._id);

    return res.status(200).json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    next(error);
  }
};

// GET PAYMENT HISTORY
export const fetchPaymentHistory = async (req, res, next) => {
  try {
    const payments = await getPaymentHistory(req.user._id);

    return res.status(200).json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    next(error);
  }
};