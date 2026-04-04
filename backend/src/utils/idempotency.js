export const buildIdempotencyKey = ({ userId, policyId, disruptionType, bucket }) =>
  `${userId}:${policyId}:${disruptionType}:${bucket}`;