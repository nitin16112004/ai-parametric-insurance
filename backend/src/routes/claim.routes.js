import { Router } from "express";
import { auth } from "../middleware/auth.middleware.js";
import { requireFields } from "../middleware/validate.middleware.js";
import { triggerClaimManually, myClaims } from "../controllers/claim.controller.js";

const router = Router();
router.post("/trigger", auth, requireFields(["policyId"]), triggerClaimManually);
router.get("/", auth, myClaims);
export default router;