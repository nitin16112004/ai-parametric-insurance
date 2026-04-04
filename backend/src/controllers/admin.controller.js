import Claim from "../models/Claim.js";
import SignalLog from "../models/SignalLog.js";
import Notification from "../models/Notification.js";
import { detectFraudClusters } from "../graph/fraudGraph.js";
import { env } from "../config/env.js";
import { ok } from "../utils/response.js";

// Utility: safe ObjectId string
const idStr = (v) => (v ? String(v) : "");

// Utility: parse cluster key like "10.0.0.7|P-6|2026-04-04T04:44"
const parseClusterMinute = (key = "") => {
  const parts = key.split("|");
  return parts[2] || null; // "YYYY-MM-DDTHH:mm"
};

// Utility: minute from date
const toMinute = (d) => {
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return null;
  return dt.toISOString().slice(0, 16); // YYYY-MM-DDTHH:mm
};

// GET /api/admin/fraud-users
export const fraudUsers = async (req, res, next) => {
  try {
    const claims = await Claim.find({
      $or: [{ fraudFlag: true }, { status: "Fraud" }],
    })
      .populate("userId", "name email trustScore")
      .populate("policyId", "triggerType")
      .sort({ createdAt: -1 });

    return ok(res, { claims });
  } catch (e) {
    next(e);
  }
};

// GET /api/admin/clusters
// Query params:
// - hours (default 24): recent time window for logs
// - includeResolved (default false): if true, do not filter resolved users
export const clusters = async (req, res, next) => {
  try {
    const hours = Math.max(1, Number(req.query.hours) || 24);
    const includeResolved =
      String(req.query.includeResolved || "false") === "true";
    const since = new Date(Date.now() - hours * 60 * 60 * 1000);

    // 1) actionable claims (unresolved)
    const actionableClaims = await Claim.find({
      status: { $in: ["Pending", "Review"] },
    })
      .select("_id userId createdAt")
      .lean();

    const actionableUserIds = new Set(actionableClaims.map((c) => idStr(c.userId)));
    const actionableByUserMinute = new Set(
      actionableClaims.map((c) => `${idStr(c.userId)}|${toMinute(c.createdAt)}`)
    );

    // 2) recent logs only
    const logs = await SignalLog.find({
      timestamp: { $gte: since },
    })
      .sort({ timestamp: -1 })
      .limit(5000)
      .lean();

    const rawClusters = detectFraudClusters(logs, env.CLUSTER_THRESHOLD) || [];

    // 3) keep only actionable clusters
    let filtered = rawClusters.filter((cl) => {
      const users = (cl.users || []).map(String);
      const minute = parseClusterMinute(cl.key);

      // if includeResolved=true, return all
      if (includeResolved) return users.length > 0;

      // keep cluster if ANY user has unresolved claim in same minute
      // fallback: if minute missing, check unresolved user presence only
      if (!minute) return users.some((u) => actionableUserIds.has(u));

      return users.some((u) => actionableByUserMinute.has(`${u}|${minute}`));
    });

    // optional: sort by size desc then latest minute desc
    filtered.sort((a, b) => {
      const sizeDiff = (b.size || 0) - (a.size || 0);
      if (sizeDiff !== 0) return sizeDiff;
      const ma = parseClusterMinute(a.key) || "";
      const mb = parseClusterMinute(b.key) || "";
      return mb.localeCompare(ma);
    });

    return ok(res, {
      clusters: filtered,
      meta: {
        hours,
        includeResolved,
        totalLogsScanned: logs.length,
        rawClusters: rawClusters.length,
        actionableClusters: filtered.length,
      },
    });
  } catch (e) {
    next(e);
  }
};

// GET /api/admin/claim-logs
export const claimLogs = async (req, res, next) => {
  try {
    const claims = await Claim.find({})
      .populate("userId", "name email trustScore")
      .populate("policyId", "triggerType")
      .sort({ createdAt: -1 })
      .limit(200);

    return ok(res, { claims });
  } catch (e) {
    next(e);
  }
};

// GET /api/admin/review-fraud-claims
// Query params:
// - status=Review,Fraud,Pending,Approved (comma-separated, optional)
// - sort=latest|oldest (default latest)
// - limit=500 (default)
export const reviewFraudClaims = async (req, res, next) => {
  try {
    const sort = (req.query.sort || "latest").toLowerCase();
    const limit = Math.min(1000, Math.max(1, Number(req.query.limit) || 500));

    let statuses = ["Review", "Fraud", "Pending", "Approved"];
    if (req.query.status) {
      const parsed = String(req.query.status)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (parsed.length) statuses = parsed;
    }

    const claims = await Claim.find({
      status: { $in: statuses },
    })
      .populate("userId", "name email trustScore")
      .populate("policyId", "triggerType")
      .sort({ createdAt: sort === "oldest" ? 1 : -1 })
      .limit(limit);

    return ok(res, { claims });
  } catch (e) {
    next(e);
  }
};

// PATCH /api/admin/claims/:id/decision
// body: { decision: "Approved" | "Fraud" | "Review", note?: string }
export const updateClaimDecision = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { decision, note = "" } = req.body;

    const allowed = ["Approved", "Fraud", "Review"];
    if (!allowed.includes(decision)) {
      return res.status(400).json({
        success: false,
        message: "Invalid decision. Allowed: Approved, Fraud, Review",
      });
    }

    const claim = await Claim.findById(id);
    if (!claim) {
      return res.status(404).json({
        success: false,
        message: "Claim not found",
      });
    }

    const prevStatus = claim.status;

    // status + fraud sync
    claim.status = decision;
    if (decision === "Fraud") claim.fraudFlag = true;
    if (decision === "Approved") claim.fraudFlag = false;
    if (decision === "Review") claim.fraudFlag = false;

    // review metadata
    claim.reviewNote = note;
    claim.reviewedAt = new Date();
    claim.reviewedBy = req.user?._id || null;

    // audit trail
    if (!Array.isArray(claim.decisionHistory)) claim.decisionHistory = [];
    claim.decisionHistory.push({
      from: prevStatus,
      to: decision,
      note,
      by: req.user?._id || null,
      at: new Date(),
    });

    await claim.save();

    // ✅ user notification on admin decision
    const notifMap = {
      Approved: {
        type: "CLAIM_APPROVED",
        title: "Claim Approved",
        message: "Your claim has been approved by admin.",
      },
      Fraud: {
        type: "CLAIM_FRAUD",
        title: "Claim Marked as Fraud",
        message: "Your claim has been marked as fraudulent by admin.",
      },
      Review: {
        type: "CLAIM_REVIEW",
        title: "Claim Under Review",
        message: "Your claim has been moved to review by admin.",
      },
    };

    const n = notifMap[decision];
    await Notification.create({
      userId: claim.userId,
      claimId: claim._id,
      type: n.type,
      title: n.title,
      message: note ? `${n.message} Note: ${note}` : n.message,
      meta: {
        previousStatus: prevStatus,
        currentStatus: decision,
      },
    });

    const updatedClaim = await Claim.findById(claim._id)
      .populate("userId", "name email trustScore")
      .populate("policyId", "triggerType")
      .populate("reviewedBy", "name email");

    return ok(res, {
      claim: updatedClaim,
      previousStatus: prevStatus,
      currentStatus: decision,
    });
  } catch (e) {
    next(e);
  }
};