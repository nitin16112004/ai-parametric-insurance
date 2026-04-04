import { fail } from "../utils/response.js";

// Only admin can access
export const requireAdmin = (req, res, next) => {
  try {
    if (!req.user) return fail(res, "Unauthorized", 401);
    if (req.user.role !== "admin") return fail(res, "Forbidden: Admin access only", 403);
    next();
  } catch {
    return fail(res, "Forbidden", 403);
  }
};