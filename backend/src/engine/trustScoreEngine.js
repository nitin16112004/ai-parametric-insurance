import { evaluateTTS } from "./ttsEngine.js";

const DEFAULT_WEIGHTS = {
  gps: 0.2,
  tower: 0.3,
  movement: 0.2,
  behavior: 0.2,
  network: 0.1,
};

export const calculateTrustScore = (features, rawSignals, weights = DEFAULT_WEIGHTS) => {
  const tts = evaluateTTS(rawSignals.towerData);

  // Normalize all inputs (0–1)
  const gps = features.gpsConsistency || 0;
  const tower = (tts.confidence || 0) / 100; // ✅ FIXED
  const movement = features.motionRealism || 0;
  const behavior = features.behaviorHistory || 0;
  const network = features.networkStability || 0;

  // Base score
  let score =
    gps * weights.gps +
    tower * weights.tower +
    movement * weights.movement +
    behavior * weights.behavior +
    network * weights.network;

  // ----------------------------
  // 🔥 Smart Penalties (NEW)
  // ----------------------------
  let penalty = 0;

  if (gps < 0.3 && movement > 0.7) {
    penalty += 0.1; // GPS mismatch but movement ok → suspicious
  }

  if (tts.anomalyFlags.includes("STATIC_TOWER")) {
    penalty += 0.1;
  }

  if (tts.anomalyFlags.includes("IMPOSSIBLE_JUMPS")) {
    penalty += 0.15;
  }

  score = score - penalty;

  // Normalize final score
  score = Math.max(0, Math.min(1, score));

  const finalScore = Math.round(score * 100);

  // ----------------------------
  // 🔥 Confidence (NEW)
  // ----------------------------
  const confidence = Math.round(
    ((gps + tower + movement + behavior + network) / 5) * 100
  );

  return {
    score: finalScore,
    confidence, // NEW
    explanation: {
      model: "weighted_explainable_v2",
      weights,
      components: { gps, tower, movement, behavior, network },
      penalties: penalty,
      ttsFlags: tts.anomalyFlags,

      humanReadable: {
        gps: gps >= 0.8 ? "matched" : gps < 0.3 ? "high mismatch" : "weak signal",

        tower: tts.anomalyFlags.length
          ? `irregular (${tts.anomalyFlags.join(", ")})`
          : "smooth",

        movement:
          movement >= 0.8
            ? "normal motion"
            : movement < 0.3
            ? "no movement detected"
            : "low/abnormal motion",

        behavior:
          behavior >= 0.7
            ? "consistent history"
            : "inconsistent behavior",

        network:
          network >= 0.7
            ? "stable network"
            : "unstable network",
      },

      summary:
        finalScore >= 80
          ? "High trust user"
          : finalScore >= 50
          ? "Moderate trust (review recommended)"
          : "Low trust (high risk)",
    },
  };
};