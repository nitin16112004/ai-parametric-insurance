import dotenv from "dotenv";
dotenv.config();

export const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number(process.env.PORT || 5000),
  MONGO_URI: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/parametric_insurance",
  JWT_SECRET: process.env.JWT_SECRET || "change_me",
  CLUSTER_THRESHOLD: Number(process.env.CLUSTER_THRESHOLD || 3),

  // Event thresholds
  RAIN_THRESHOLD_MM: Number(process.env.RAIN_THRESHOLD_MM || 20),
  TRAFFIC_DELAY_THRESHOLD_MIN: Number(process.env.TRAFFIC_DELAY_THRESHOLD_MIN || 60),
  AQI_THRESHOLD: Number(process.env.AQI_THRESHOLD || 180),
};