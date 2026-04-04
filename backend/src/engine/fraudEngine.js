export const evaluateFraud = ({ features, trustScore, collective }) => {
  const reasons = [];
  let riskScore = 0;

  // ----------------------------
  // Individual Layer
  // ----------------------------
  if (features.gpsConsistency < 0.5) {
    reasons.push("GPS_MISMATCH");
    riskScore += 25;
  }

  if (features.motionRealism < 0.3) {
    reasons.push("NO_MOVEMENT");
    riskScore += 25;
  }

  if (features.unrealisticSpeed) {
    reasons.push("UNREALISTIC_SPEED");
    riskScore += 20;
  }

  // ----------------------------
  // Behavioral Layer
  // ----------------------------
  if (features.repeatedPattern) {
    reasons.push("REPEATED_PATTERN");
    riskScore += 20;
  }

  if (features.abnormalFrequency) {
    reasons.push("ABNORMAL_FREQUENCY");
    riskScore += 15;
  }

  // ----------------------------
  // Collective Layer
  // ----------------------------
  if (collective.similarityScore > 0.85) {
    reasons.push("CROSS_USER_SIMILARITY");
    riskScore += 20;
  }

  if (collective.synchronizedActions) {
    reasons.push("SYNC_ACTIONS");
    riskScore += 20;
  }

  // ----------------------------
  // Impossibility Engine
  // ----------------------------
  if (features.impossiblePhysicalPattern) {
    reasons.push("PHYSICAL_IMPOSSIBILITY");
    riskScore += 25;
  }

  // ----------------------------
  // Trust-aware adjustment
  // ----------------------------
  if (trustScore < 50) {
    riskScore += 15;
  }

  // ----------------------------
  // 🔥 NEW: Multi-condition fraud trigger
  // ----------------------------
  const strongFraud =
    features.gpsConsistency < 0.3 &&
    features.motionRealism < 0.3;

  const patternFraud =
    features.repeatedPattern &&
    collective.similarityScore > 0.8;

  // ----------------------------
  // Normalize score
  // ----------------------------
  riskScore = Math.min(100, riskScore);

  // ----------------------------
  // FINAL DECISION LOGIC
  // ----------------------------
  let fraudFlag = false;

  if (riskScore >= 65) {
    fraudFlag = true;
  }

  if (strongFraud || patternFraud) {
    fraudFlag = true;
    riskScore = Math.max(riskScore, 75);
  }

  // ----------------------------
  // Risk Level
  // ----------------------------
  let riskLevel = "low";
  if (riskScore >= 40) riskLevel = "medium";
  if (riskScore >= 65) riskLevel = "high";

  return {
    fraudFlag,
    riskScore,
    riskLevel,
    explanation: reasons.length ? reasons : ["NO_MAJOR_ANOMALY"],
  };
};