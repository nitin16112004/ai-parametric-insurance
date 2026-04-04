import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../src/models/User.js";
import { hashPassword } from "../src/utils/hash.js";

dotenv.config({ path: "../backend/.env" }); // if running from project root

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = "admin@aiinsurance.com";
    const password = "Admin@123";

    const existing = await User.findOne({ email });
    if (existing) {
      if (existing.role !== "admin") {
        existing.role = "admin";
        await existing.save();
      }
      console.log("✅ Admin already exists:", email);
      process.exit(0);
    }

    await User.create({
      name: "System Admin",
      email,
      password: await hashPassword(password),
      role: "admin",
      location: { city: "HQ" },
    });

    console.log("✅ Admin created");
    console.log("Email:", email);
    console.log("Password:", password);
    process.exit(0);
  } catch (e) {
    console.error("❌ seed admin failed:", e.message);
    process.exit(1);
  }
};

run();