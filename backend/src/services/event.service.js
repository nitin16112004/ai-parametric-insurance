import { env } from "../config/env.js";
import { logger } from "../utils/logger.js";

/**
 * External API integration point (currently simulated with resilient fallback)
 */
export const getEventSnapshot = async (location) => {
  try {
    const rainMm = Math.floor(Math.random() * 50);
    const trafficDelayMins = Math.floor(Math.random() * 120);
    const aqi = Math.floor(Math.random() * 350);

    return {
      rainMm,
      trafficDelayMins,
      aqi,
      triggers: {
        rain: rainMm > env.RAIN_THRESHOLD_MM,
        traffic: trafficDelayMins > env.TRAFFIC_DELAY_THRESHOLD_MIN,
        pollution: aqi > env.AQI_THRESHOLD,
      },
    };
  } catch (err) {
    logger.error("Event API failed, using fallback", err.message);
    return {
      rainMm: 0,
      trafficDelayMins: 10,
      aqi: 80,
      triggers: { rain: false, traffic: false, pollution: false },
    };
  }
};