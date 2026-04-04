import Notification from "../models/Notification.js";
import { ok } from "../utils/response.js";

export const myNotifications = async (req, res, next) => {
  try {
    const list = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    const unreadCount = await Notification.countDocuments({
      userId: req.user._id,
      read: false,
    });

    return ok(res, { notifications: list, unreadCount });
  } catch (e) {
    next(e);
  }
};

export const markNotificationRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const item = await Notification.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      { $set: { read: true } },
      { new: true }
    );

    if (!item) {
      return res.status(404).json({ success: false, message: "Notification not found" });
    }

    return ok(res, { notification: item });
  } catch (e) {
    next(e);
  }
};

export const markAllRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { userId: req.user._id, read: false },
      { $set: { read: true } }
    );
    return ok(res, { done: true });
  } catch (e) {
    next(e);
  }
};