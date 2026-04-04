/**
 * Tower Transition Signature (TTS) - robust and reusable
 * Input:
 *  towerData = {
 *    transitions: [{from,to,ts,rssi}, ...] | number,
 *    staticTower: boolean,
 *    impossibleJumps: number,
 *    repeatedSequence: boolean,
 *    syncTiming: boolean
 *  }
 * Output:
 *  { confidence: 0..1, anomalyFlags: [], meta: {...} }
 */

export const evaluateTTS = (towerData = {}) => {
  const {
    transitions = [],
    staticTower = false,
    impossibleJumps = 0,
    repeatedSequence = false,
    syncTiming = false,
  } = towerData;

  // Normalize transitions to array safely
  const normalizedTransitions = Array.isArray(transitions)
    ? transitions
    : Number.isFinite(transitions)
    ? Array.from({ length: transitions }, (_, i) => ({
        from: `X-${i}`,
        to: `X-${i + 1}`,
        ts: new Date().toISOString(),
      }))
    : [];

  const transitionCount = normalizedTransitions.length;

  let confidence = 1.0;
  const anomalyFlags = [];

  // Basic movement realism checks
  if (transitionCount < 2) {
    confidence -= 0.1;
    anomalyFlags.push("LOW_TRANSITIONS");
  }

  if (staticTower) {
    confidence -= 0.25;
    anomalyFlags.push("STATIC_TOWER");
  }

  if (impossibleJumps > 0) {
    confidence -= Math.min(0.3, impossibleJumps * 0.1);
    anomalyFlags.push("IMPOSSIBLE_JUMP");
  }

  if (repeatedSequence) {
    confidence -= 0.2;
    anomalyFlags.push("REPEATED_SEQUENCE");
  }

  if (syncTiming) {
    confidence -= 0.15;
    anomalyFlags.push("SYNC_TIMING");
  }

  // Optional sequence smoothness check
  // Penalize if too many repeated "from->to" edges
  const edgeMap = new Map();
  for (const t of normalizedTransitions) {
    const key = `${t.from}->${t.to}`;
    edgeMap.set(key, (edgeMap.get(key) || 0) + 1);
  }
  const maxEdgeRepeat = Math.max(0, ...edgeMap.values());
  if (maxEdgeRepeat >= 3) {
    confidence -= 0.1;
    anomalyFlags.push("EDGE_PATTERN_REPEAT");
  }

  confidence = Math.max(0, Math.min(1, Number(confidence.toFixed(2))));

  return {
    confidence,
    anomalyFlags,
    meta: {
      transitionCount,
      maxEdgeRepeat,
    },
  };
};