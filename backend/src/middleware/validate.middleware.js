import { fail } from "../utils/response.js";

export const requireFields = (fields = []) => (req, res, next) => {
  const missing = fields.filter((f) => req.body[f] === undefined || req.body[f] === null || req.body[f] === "");
  if (missing.length) return fail(res, `Missing fields: ${missing.join(", ")}`, 400);
  next();
};