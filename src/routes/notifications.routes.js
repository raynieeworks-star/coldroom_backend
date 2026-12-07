import { Router } from "express";

import {
  getMyNotifications,
  markAllAsRead,
  getNotificationById,
  markAsRead, 
  deleteNotification,
} from "../controllers/notifications.controller.js";

const router = Router();

// Get all notifications
router.get("/", getMyNotifications);

// Mark all notifications as read
router.patch("/read-all", markAllAsRead);

// Get a specific notification
router.get("/:id", getNotificationById);

// Mark notification as read
router.patch("/:id/read", markAsRead);

// Delete notification
router.delete("/:id", deleteNotification);

export default router;