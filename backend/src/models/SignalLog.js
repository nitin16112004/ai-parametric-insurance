import mongoose from "mongoose";

const signalLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    gpsData: mongoose.Schema.Types.Mixed,
    towerData: mongoose.Schema.Types.Mixed,
    deviceMotion: mongoose.Schema.Types.Mixed,
    networkInfo: mongoose.Schema.Types.Mixed,
    timestamp: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export default mongoose.model("SignalLog", signalLogSchema);