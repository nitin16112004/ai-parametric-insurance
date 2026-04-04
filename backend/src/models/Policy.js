import mongoose from "mongoose";

const policySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    premium: { type: Number, required: true },
    location: { city: String, lat: Number, lon: Number },
    triggerType: { type: String, enum: ["rain", "traffic", "pollution"], required: true },
    status: { type: String, enum: ["Active", "Expired"], default: "Active" },
  },
  { timestamps: true }
);

export default mongoose.model("Policy", policySchema);