import {
  initiatePayment,
  confirmPayment,
  getPaymentById,
  getMyPayments,
  getFacilityPaymentHistory,
} from "../services/payment.service.js";

// INITIATE PAYMENT
export const initiatePayment = async (req, res, next) => {
  try {
    const result = await initiatePayment(
      req.user._id,
      req.user.role,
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

// CONFIRM PAYMENT
export const confirmPayment = async (req, res, next) => {
  try {
    const result = await confirmPayment(
      req.params.paymentId,
      req.user._id,
      req.user.role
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
      req.user._id,
      req.user.role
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
      payments,
    });
  } catch (error) {
    next(error);
  }
};

// GET FACILITY PAYMENT HISTORY
export const fetchFacilityPaymentHistory = async (req, res, next) => {
  try {
    const payments = await getFacilityPaymentHistory(req.user._id);

    return res.status(200).json({
      success: true,
      payments,
    });
  } catch (error) {
    next(error);
  }
};