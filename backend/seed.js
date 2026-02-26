// ─────────────────────────────────────────────────────────
// seed.js  ← Run: npm run seed
// ─────────────────────────────────────────────────────────

import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.model.js";

dotenv.config();

const seedUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connected for seeding");

    // Clear old users
    await User.deleteMany();
    console.log("🗑 Old users removed");

    // Create demo users
    await User.create([
      {
        name: "Admin User",
        email: "admin@company.com",
        password: "Admin@123",
        employeeId: "EMP001",
        squad: 1, // ✅ must be >= 1 (schema validation)
        batch: 1,
        role: "admin",
        designatedSeat: 1,
      },
      {
        name: "Squad1 Member1",
        email: "squad1.member1@company.com",
        password: "Pass@123",
        employeeId: "EMP101",
        squad: 1,
        batch: 1,
        role: "member",
        designatedSeat: 5,
      },
      {
        name: "Squad2 Member1",
        email: "squad2.member1@company.com",
        password: "Pass@123",
        employeeId: "EMP201",
        squad: 2,
        batch: 2,
        role: "member",
        designatedSeat: 25,
      },
    ]);

    console.log("🎉 Demo users created successfully!");
    process.exit();
  } catch (err) {
    console.error("❌ Seeding failed:", err.message);
    process.exit(1);
  }
};

seedUsers();