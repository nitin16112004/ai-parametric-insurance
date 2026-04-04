import User from "../models/User.js";
import Policy from "../models/Policy.js";
import Claim from "../models/Claim.js";
import { processClaim } from "../services/claim.service.js";
import { ok, fail } from "../utils/response.js";

/**
 * @desc Trigger claim manually
 * @route POST /api/claims/trigger
 * @access Private
 */
export const triggerClaimManually = async (req, res, next) => {
  try {
    const { policyId, disruptionType, simulateFraud } = req.body;

    // ----------------------------
    // Validation
    // ----------------------------
    if (!policyId) {
      return fail(res, "Policy ID is required", 400);
    }

    // ----------------------------
    // Fetch user & policy
    // ----------------------------
    const [user, policy] = await Promise.all([
      User.findById(req.user.id),
      Policy.findOne({
        _id: policyId,
        userId: req.user.id,
        status: "Active",
      }),
    ]);

    if (!user) {
      return fail(res, "User not found", 404);
    }

    if (!policy) {
      return fail(res, "Active policy not found", 404);
    }

    // ----------------------------
    // Idempotency (prevent duplicate claims)
    // ----------------------------
    const timeBucket = new Date().toISOString().slice(0, 16);

    const existingClaim = await Claim.findOne({
      userId: user._id,
      policyId: policy._id,
      disruptionType: disruptionType || policy.triggerType,
      idempotencyKey: `${user._id}:${policy._id}:${disruptionType || policy.triggerType}:${timeBucket}`,
    });

    if (existingClaim) {
      return ok(
        res,
        { claim: existingClaim, deduplicated: true },
        "Duplicate request detected (idempotent)",
        200
      );
    }

    // ----------------------------
    // Process Claim (CORE LOGIC)
    // ----------------------------
    const result = await processClaim({
      user,
      policy,
      disruptionType: disruptionType || policy.triggerType,
      timeBucket,
      simulateFraud: simulateFraud || false, // 🔥 IMPORTANT
    });

    // ----------------------------
    // Success Response
    // ----------------------------
    return ok(res, result, "Claim processed", 201);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Get logged-in user's claims
 * @route GET /api/claims
 * @access Private
 */
export const myClaims = async (req, res, next) => {
  try {
    const claims = await Claim.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .lean();

    return ok(res, { claims }, "User claims fetched");
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Get single claim details
 * @route GET /api/claims/:id
 * @access Private
 */
export const getClaimById = async (req, res, next) => {
  try {
    const claim = await Claim.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!claim) {
      return fail(res, "Claim not found", 404);
    }

    return ok(res, { claim });
  } catch (error) {
    next(error);
  }
};