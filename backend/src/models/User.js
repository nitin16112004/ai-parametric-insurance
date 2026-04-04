import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, unique: true, index: true, required: true },
    password: { type: String, required: true },

    // NEW: role-based access
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
      index: true,
    },

    location: { city: String, lat: Number, lon: Number },
    trustScore: { type: Number, default: 50 },
    mobilityProfile: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);