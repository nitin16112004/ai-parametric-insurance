/**
 * Signal collection service (MVP simulation)
 * - Produces consistent shapes for engine modules
 * - transitions is ALWAYS an array
 */

const randomBool = (pTrue = 0.5) => Math.random() < pTrue;
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randFloat = (min, max) => Number((Math.random() * (max - min) + min).toFixed(2));

function buildTransitions(count = 3) {
  const towers = ["T-A", "T-B", "T-C", "T-D", "T-E"];
  const now = Date.now();
  const out = [];

  for (let i = 0; i < count; i++) {
    const from = towers[rand(0, towers.length - 1)];
    let to = towers[rand(0, towers.length - 1)];
    if (to === from) to = towers[(towers.indexOf(from) + 1) % towers.length];

    out.push({
      from,
      to,
      ts: new Date(now - (count - i) * 15000).toISOString(), // 15s spacing
      rssi: rand(-110, -70),
    });
  }
  return out;
}

export const collectSignals = () => {
  const gpsMatched = randomBool(0.8);
  const motionRealism = randFloat(0.0, 1.0);
  const behaviorHistory = randFloat(0.4, 1.0);
  const networkStability = randFloat(0.3, 1.0);

  const transitionsCount = rand(1, 5);

  const raw = {
    gpsData: {
      lat: 12.97 + Math.random() * 0.01,
      lon: 77.59 + Math.random() * 0.01,
      gpsMatched,
      accuracyMeters: rand(5, 60),
    },
    towerData: {
      patternId: `P-${rand(1, 6)}`,
      transitions: buildTransitions(transitionsCount), // ALWAYS array
      staticTower: randomBool(0.15),
      impossibleJumps: randomBool(0.1) ? rand(1, 2) : 0,
      repeatedSequence: randomBool(0.12),
      syncTiming: randomBool(0.1),
    },
    deviceMotion: {
      variance: motionRealism,
      accel: randFloat(0.1, 2.5),
      gyro: randFloat(0.1, 1.5),
    },
    networkInfo: {
      ip: `10.0.0.${rand(1, 8)}`,
      isp: ["Jio", "Airtel", "Vi"][rand(0, 2)],
      asn: `AS${rand(10000, 99999)}`,
      stability: networkStability,
    },
  };

  const features = {
    gpsConsistency: gpsMatched ? 1 : 0,
    motionRealism, // 0..1
    behaviorHistory, // 0..1
    networkStability, // 0..1

    // anomaly helpers for fraud engine
    unrealisticSpeed: randomBool(0.08),
    repeatedPattern: raw.towerData.repeatedSequence,
    abnormalFrequency: randomBool(0.1),
    impossiblePhysicalPattern: randomBool(0.05),
  };

  const collective = {
    similarityScore: randFloat(0.0, 1.0),
    synchronizedActions: raw.towerData.syncTiming,
  };

  return { raw, features, collective };
};