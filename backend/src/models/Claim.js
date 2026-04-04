import mongoose from "mongoose";

const decisionHistorySchema = new mongoose.Schema(
  {
    from: { type: String, enum: ["Pending", "Approved", "Review", "Fraud"], required: true },
    to: { type: String, enum: ["Pending", "Approved", "Review", "Fraud"], required: true },
    note: { type: String, default: "" },
    by: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }, // admin user
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const claimSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    policyId: { type: mongoose.Schema.Types.ObjectId, ref: "Policy", required: true, index: true },

    trustScore: { type: Number, required: true },
    fraudFlag: { type: Boolean, default: false },
    riskScore: { type: Number, default: 0 }, // fraud risk score 0-100

    status: {
      type: String,
      enum: ["Pending", "Approved", "Review", "Fraud"],
      default: "Pending",
      index: true,
    },

    disruptionType: {
      type: String,
      enum: ["rain", "traffic", "pollution"],
      required: true,
    },

    explanation: { type: mongoose.Schema.Types.Mixed, default: {} },
    idempotencyKey: { type: String, unique: true, sparse: true, index: true },

    // NEW: admin review fields
    reviewNote: { type: String, default: "" },
    reviewedAt: { type: Date, default: null },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },

    // NEW: status transitions audit trail
    decisionHistory: { type: [decisionHistorySchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("Claim", claimSchema);