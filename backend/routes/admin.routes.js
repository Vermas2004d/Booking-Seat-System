// ─────────────────────────────────────────────────────────────────────────────
// routes/admin.routes.js
// Admin-only endpoints for managing users and viewing all bookings
// ─────────────────────────────────────────────────────────────────────────────

import express from "express";
import User from "../models/User.model.js";
import Booking from "../models/Booking.model.js";
import BufferPool from "../models/BufferPool.model.js";
import { protect, adminOnly } from "../middleware/auth.middleware.js";
import { toMidnight } from "../utils/dateUtils.js";

const router = express.Router();

// Apply both middlewares to ALL admin routes below
// (user must be logged in AND must be an admin)
router.use(protect, adminOnly);

// ── GET /api/admin/dashboard ──────────────────────────────────────────────────
// Today's booking summary stats
router.get("/dashboard", async (_req, res) => {
  try {
    const today        = toMidnight(new Date());
    const todayBookings = await Booking.find({ bookingDate: today, status: "active" })
      .populate("user", "name employeeId squad batch");

    const pool         = await BufferPool.findOne({ date: today });
    const totalMembers = await User.countDocuments({ role: "member" });

    res.json({
      totalMembers,
      today: {
        totalBooked:      todayBookings.length,
        designatedBooked: todayBookings.filter((b) => b.bookingType === "designated").length,
        bufferBooked:     todayBookings.filter((b) => b.bookingType === "buffer").length,
        bufferAvailable:  pool ? pool.availableBuffer : 10,
        bookings:         todayBookings,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/admin/users ──────────────────────────────────────────────────────
// All users (excluding passwords), sorted by squad
router.get("/users", async (_req, res) => {
  try {
    const users = await User.find().select("-password").sort({ squad: 1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/admin/bookings/:date ─────────────────────────────────────────────
// All bookings for a specific date (any status)
router.get("/bookings/:date", async (req, res) => {
  try {
    const date     = toMidnight(req.params.date);
    const bookings = await Booking.find({ bookingDate: date })
      .populate("user", "name employeeId squad batch designatedSeat")
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;