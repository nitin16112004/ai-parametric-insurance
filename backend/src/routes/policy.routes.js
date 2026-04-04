import { Router } from "express";
import { auth } from "../middleware/auth.middleware.js";
import { requireFields } from "../middleware/validate.middleware.js";
import { createPolicy, listPolicies } from "../controllers/policy.controller.js";

const router = Router();
router.post("/", auth, requireFields(["premium", "location", "triggerType"]), createPolicy);
router.get("/", auth, listPolicies);
export default router;