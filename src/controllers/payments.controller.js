import {
  initiatePayment as initiatePaymentService,
  confirmPayment as confirmPaymentService,
  getPaymentById as findPaymentById,
  getMyPayments as fetchMyPayments,
  getFacilityPaymentHistory as fetchFacilityPaymentHistory,
} from "../services/payment.service.js";

// INITIATE PAYMENT
export const initiatePayment = async (req, res, next) => {
  try {
    const result = await initiatePaymentService(
      req.user.id,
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
    const result = await confirmPaymentService(
      req.params.paymentId,
      req.user.id,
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
export const getPaymentById = async (req, res, next) => {
  try {
    const payment = await findPaymentById(
      req.params.paymentId,
      req.user.id,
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
export const getMyPayments = async (req, res, next) => {
  try {
    const payments = await fetchMyPayments(req.user.id);

    return res.status(200).json({
      success: true,
      payments,
    });
  } catch (error) {
    next(error);
  }
};

// GET FACILITY PAYMENT HISTORY
export const getFacilityPaymentHistory = async (req, res, next) => {
  try {
    const payments = await fetchFacilityPaymentHistory(req.user.id);

    return res.status(200).json({
      success: true,
      payments,
    });
  } catch (error) {
    next(error);
  }
};