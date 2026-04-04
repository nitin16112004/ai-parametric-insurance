import cron from "node-cron";
import Policy from "../models/Policy.js";
import User from "../models/User.js";
import { getEventSnapshot } from "../services/event.service.js";
import { processClaim } from "../services/claim.service.js";
import { logger } from "../utils/logger.js";

/**
 * Periodic event scanner:
 * - fetches event snapshot
 * - auto-triggers claims for matched policies
 */
export const startScheduler = () => {
  cron.schedule("*/2 * * * *", async () => {
    try {
      logger.info("Scheduler tick");
      const policies = await Policy.find({ status: "Active" }).limit(100);

      for (const policy of policies) {
        const user = await User.findById(policy.userId);
        if (!user) continue;

        const snapshot = await getEventSnapshot(policy.location);
        const shouldTrigger = snapshot.triggers[policy.triggerType];
        if (!shouldTrigger) continue;

        const bucket = new Date().toISOString().slice(0, 16); // minute bucket
        await processClaim({
          user,
          policy,
          disruptionType: policy.triggerType,
          timeBucket: bucket,
        });
      }
    } catch (e) {
      logger.error("Scheduler error:", e.message);
    }
  });
};