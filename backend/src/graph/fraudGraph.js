/**
 * Detect suspicious clusters from signal logs.
 * Expected log shape (flexible):
 * {
 *   userId: ObjectId|string,
 *   ipHash?: string,     // preferred
 *   ip?: string,         // fallback
 *   policyId?: ObjectId|string,
 *   policyCode?: string, // fallback
 *   towerId?: string,    // fallback pattern
 *   pattern?: string,    // fallback pattern
 *   timestamp: Date|string|number
 * }
 */

const toMinute = (ts) => {
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 16); // YYYY-MM-DDTHH:mm
};

const toStr = (v, fallback = "") => (v === undefined || v === null ? fallback : String(v));

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

/**
 * @param {Array} logs
 * @param {number} threshold minimum users in cluster
 * @returns {Array} clusters sorted by severity desc
 */
export const detectFraudClusters = (logs = [], threshold = 2) => {
  if (!Array.isArray(logs) || logs.length === 0) return [];

  // 1) build raw clusters by key = ip|policy|minute
  const bucket = new Map();

  for (const log of logs) {
    const userId = toStr(log.userId);
    if (!userId) continue;

    const ip = toStr(log.ipHash || log.ip || "unknown-ip");
    const policy = toStr(log.policyId || log.policyCode || "unknown-policy");
    const pattern = toStr(log.pattern || log.towerId || policy); // shown in key middle piece
    const minute = toMinute(log.timestamp);
    if (!minute) continue;

    const key = `${ip}|${pattern}|${minute}`;

    if (!bucket.has(key)) {
      bucket.set(key, {
        key,
        usersSet: new Set(),
        firstSeen: new Date(log.timestamp),
        lastSeen: new Date(log.timestamp),
        rawEvents: 0,
      });
    }

    const item = bucket.get(key);
    item.usersSet.add(userId);
    item.rawEvents += 1;

    const ts = new Date(log.timestamp);
    if (ts < item.firstSeen) item.firstSeen = ts;
    if (ts > item.lastSeen) item.lastSeen = ts;
  }

  // 2) convert to list with threshold
  let clusters = Array.from(bucket.values())
    .map((c) => ({
      key: c.key,
      users: Array.from(c.usersSet),
      size: c.usersSet.size,
      rawEvents: c.rawEvents,
      firstSeen: c.firstSeen,
      lastSeen: c.lastSeen,
    }))
    .filter((c) => c.size >= threshold);

  if (!clusters.length) return [];

  // 3) repeat user frequency across clusters
  const userClusterFreq = new Map();
  for (const c of clusters) {
    for (const u of c.users) {
      userClusterFreq.set(u, (userClusterFreq.get(u) || 0) + 1);
    }
  }

  // 4) severity scoring
  const now = Date.now();

  clusters = clusters.map((c) => {
    // size score (0-50): more users => higher score
    const sizeScore = clamp((c.size / 6) * 50, 0, 50);

    // repeat users score (0-30)
    // avg frequency among cluster users; freq>1 means user appears in multiple clusters
    const avgFreq =
      c.users.reduce((sum, u) => sum + (userClusterFreq.get(u) || 1), 0) / c.users.length;
    const repeatScore = clamp(((avgFreq - 1) / 4) * 30, 0, 30);

    // recency score (0-20): last 2h high, 24h lower
    const ageMinutes = (now - new Date(c.lastSeen).getTime()) / (1000 * 60);
    let recencyScore = 0;
    if (ageMinutes <= 120) recencyScore = 20;
    else if (ageMinutes <= 360) recencyScore = 14;
    else if (ageMinutes <= 720) recencyScore = 9;
    else if (ageMinutes <= 1440) recencyScore = 4;
    else recencyScore = 1;

    const severity = Math.round(clamp(sizeScore + repeatScore + recencyScore, 0, 100));

    let severityLabel = "LOW";
    if (severity >= 70) severityLabel = "HIGH";
    else if (severity >= 40) severityLabel = "MEDIUM";

    return {
      ...c,
      severity, // 0-100
      severityLabel, // LOW|MEDIUM|HIGH
      factors: {
        sizeScore: Math.round(sizeScore),
        repeatScore: Math.round(repeatScore),
        recencyScore: Math.round(recencyScore),
        avgUserRepeat: Number(avgFreq.toFixed(2)),
      },
      usersRepeated: c.users.filter((u) => (userClusterFreq.get(u) || 0) > 1).length,
    };
  });

  // 5) sort by severity desc, then latest
  clusters.sort((a, b) => {
    if (b.severity !== a.severity) return b.severity - a.severity;
    return new Date(b.lastSeen).getTime() - new Date(a.lastSeen).getTime();
  });

  return clusters;
};