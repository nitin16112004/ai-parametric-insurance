import Policy from "../models/Policy.js";
import { ok } from "../utils/response.js";

export const createPolicy = async (req, res, next) => {
  try {
    const policy = await Policy.create({
      userId: req.user.id,
      premium: req.body.premium,
      location: req.body.location,
      triggerType: req.body.triggerType,
      status: "Active",
    });
    return ok(res, { policy }, "Policy created", 201);
  } catch (e) { next(e); }
};

export const listPolicies = async (req, res, next) => {
  try {
    const policies = await Policy.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return ok(res, { policies });
  } catch (e) { next(e); }
};