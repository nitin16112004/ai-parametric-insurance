import Claim from "../models/Claim.js";
import SignalLog from "../models/SignalLog.js";
import User from "../models/User.js";
import { collectSignals } from "./signal.service.js";
import { calculateTrustScore } from "../engine/trustScoreEngine.js";
import { evaluateFraud } from "../engine/fraudEngine.js";
import { buildIdempotencyKey } from "../utils/idempotency.js";

/**
 * Deterministic claim pipeline with idempotency
 */
export const processClaim = async ({ user, policy, disruptionType, timeBucket }) => {
  const idempotencyKey = buildIdempotencyKey({
    userId: user._id,
    policyId: policy._id,
    disruptionType,
    bucket: timeBucket,
  });

  const existing = await Claim.findOne({ idempotencyKey });
  if (existing) return { claim: existing, deduplicated: true };

  const telemetry = collectSignals();
  const trust = calculateTrustScore(
    {
      gpsConsistency: telemetry.features.gpsConsistency,
      motionRealism: telemetry.features.motionRealism,
      behaviorHistory: telemetry.features.behaviorHistory,
      networkStability: telemetry.features.networkStability,
    },
    telemetry.raw
  );

  const fraud = evaluateFraud({
    features: telemetry.features,
    trustScore: trust.score,
    collective: telemetry.collective,
  });

  let status = "Review";
  if (trust.score > 80 && !fraud.fraudFlag) status = "Approved";
  else if (trust.score < 50 || fraud.riskLevel === "high") status = "Fraud";

  const [claim] = await Promise.all([
    Claim.create({
      userId: user._id,
      policyId: policy._id,
      trustScore: trust.score,
      fraudFlag: fraud.fraudFlag,
      riskScore: fraud.riskScore,
      status,
      disruptionType,
      explanation: {
        trust: trust.explanation,
        fraud: fraud.explanation,
      },
      idempotencyKey,
    }),
    SignalLog.create({
      userId: user._id,
      gpsData: telemetry.raw.gpsData,
      towerData: telemetry.raw.towerData,
      deviceMotion: telemetry.raw.deviceMotion,
      networkInfo: telemetry.raw.networkInfo,
      timestamp: new Date(),
    }),
    User.findByIdAndUpdate(user._id, { trustScore: trust.score }),
  ]);

  return { claim, trust, fraud, deduplicated: false };
};