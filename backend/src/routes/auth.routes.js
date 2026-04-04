import { Router } from "express";
import { register, login } from "../controllers/auth.controller.js";
import { requireFields } from "../middleware/validate.middleware.js";

const router = Router();
router.post("/register", requireFields(["name", "email", "password"]), register);
router.post("/login", requireFields(["email", "password"]), login);
export default router;