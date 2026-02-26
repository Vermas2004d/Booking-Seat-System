// ─────────────────────────────────────────────────────────────────────────────
// routes/auth.routes.js
// Handles: Login and Get Current User
// ─────────────────────────────────────────────────────────────────────────────

import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.model.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// Helper: create a JWT token that expires in 7 days
const createToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });

// ── POST /api/auth/login ──────────────────────────────────────────────────────
// Body: { email, password }
// Returns: { token, user }
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "No account found with that email." });
    }

    // 2. Check password
    const passwordMatch = await user.matchPassword(password);
    if (!passwordMatch) {
      return res.status(401).json({ message: "Wrong password. Try again." });
    }

    // 3. Send back token + user info (never send password!)
    res.json({
      token: createToken(user._id),
      user: {
        _id:            user._id,
        name:           user.name,
        email:          user.email,
        employeeId:     user.employeeId,
        squad:          user.squad,
        batch:          user.batch,
        role:           user.role,
        designatedSeat: user.designatedSeat,
        // Attach working days so frontend knows without recalculating
        workingDays:    user.batch === 1 ? [1, 2, 3] : [4, 5],
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/auth/me ──────────────────────────────────────────────────────────
// Returns the currently logged-in user (requires token)
router.get("/me", protect, (req, res) => {
  const u = req.user;
  res.json({
    _id:            u._id,
    name:           u.name,
    email:          u.email,
    employeeId:     u.employeeId,
    squad:          u.squad,
    batch:          u.batch,
    role:           u.role,
    designatedSeat: u.designatedSeat,
    workingDays:    u.batch === 1 ? [1, 2, 3] : [4, 5],
  });
});

export default router;