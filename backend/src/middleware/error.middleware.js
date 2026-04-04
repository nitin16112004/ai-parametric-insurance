import { logger } from "../utils/logger.js";
import { fail } from "../utils/response.js";

export const errorHandler = (err, req, res, next) => {
  logger.error(err);
  return fail(res, err.message || "Internal Server Error", err.status || 500);
};