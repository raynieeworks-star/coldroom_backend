import {
  initiatePayment as initiatePaymentService,
  verifyPayment as verifyPaymentService,
  getPaymentById as getPaymentByIdService,
  getMyPayments as getMyPaymentsService,
  getPaymentHistory as getPaymentHistoryService,
} from "../services/payment.service.js";

// Initiate payment
export const initiatePayment = async (req, res, next) => {
  try {
    const result = await initiatePaymentService({
      ...req.body,
      userId: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Payment initiated successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Verify payment
export const verifyPayment = async (req, res, next) => {
  try {
    const result = await verifyPaymentService({
      ...req.body,
      userId: req.user.id,
    });

    res.status(200).json({
      success: true,
      message: "Payment verification completed.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Get a specific payment
export const getPaymentById = async (req, res, next) => {
  try {
    const payment = await getPaymentByIdService(
      req.params.id,
      req.user.id
    );

    res.status(200).json({
      success: true,
      data: payment,
    });
  } catch (error) {
    next(error);
  }
};

// Get all payments belonging to the logged-in user
export const getMyPayments = async (req, res, next) => {
  try {
    const payments = await getMyPaymentsService(req.user.id);

    res.status(200).json({
      success: true,
      count: payments.length,
      data: payments,
    });
  } catch (error) {
    next(error);
  }
};

// Get payment history
export const getPaymentHistory = async (req, res, next) => {
  try {
    const history = await getPaymentHistoryService(
      req.user.id,
      req.query
    );

    res.status(200).json({
      success: true,
      count: history.length,
      data: history,
    });
  } catch (error) {
    next(error);
  }
};