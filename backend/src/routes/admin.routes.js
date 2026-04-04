import { Router } from "express";
import {
  fraudUsers,
  clusters,
  claimLogs,
  reviewFraudClaims,
  updateClaimDecision,
} from "../controllers/admin.controller.js";

import { auth } from "../middleware/auth.middleware.js";
import { requireAdmin } from "../middleware/rbac.middleware.js";

const router = Router();

// ✅ Secure all admin routes: login required + admin role required
router.use(auth, requireAdmin);

// Admin routes
router.get("/fraud-users", fraudUsers);
router.get("/clusters", clusters);
router.get("/claim-logs", claimLogs);
router.get("/review-fraud-claims", reviewFraudClaims);
router.patch("/claims/:id/decision", updateClaimDecision);

export default router;