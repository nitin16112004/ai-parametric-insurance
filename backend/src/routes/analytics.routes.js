import { Router } from "express";
import { trustTrend, fraudStats } from "../controllers/analytics.controller.js";

const router = Router();
router.get("/trust-trend", trustTrend);
router.get("/fraud-stats", fraudStats);
export default router;