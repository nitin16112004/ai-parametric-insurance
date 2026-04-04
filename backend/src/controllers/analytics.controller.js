import Claim from "../models/Claim.js";
import User from "../models/User.js";
import { ok } from "../utils/response.js";

export const trustTrend = async (req, res, next) => {
  try {
    const users = await User.find({}, "name email trustScore updatedAt").sort({ updatedAt: -1 });
    return ok(res, { users });
  } catch (e) { next(e); }
};

export const fraudStats = async (req, res, next) => {
  try {
    const [total, approved, review, fraud] = await Promise.all([
      Claim.countDocuments(),
      Claim.countDocuments({ status: "Approved" }),
      Claim.countDocuments({ status: "Review" }),
      Claim.countDocuments({ status: "Fraud" }),
    ]);

    const fraudRate = total ? Number(((fraud / total) * 100).toFixed(2)) : 0;
    return ok(res, { total, approved, review, fraud, fraudRate });
  } catch (e) { next(e); }
};