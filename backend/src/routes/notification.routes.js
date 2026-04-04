import { Router } from "express";
import { auth } from "../middleware/auth.middleware.js";
import {
  myNotifications,
  markNotificationRead,
  markAllRead,
} from "../controllers/notification.controller.js";

const router = Router();

router.get("/my", auth, myNotifications);
router.patch("/:id/read", auth, markNotificationRead);
router.patch("/read-all", auth, markAllRead);

export default router;