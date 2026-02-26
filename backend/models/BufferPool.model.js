// ─────────────────────────────────────────────────────────────────────────────
// models/BufferPool.model.js
// Tracks the buffer seat availability for EACH day separately
// Base buffer = seats 41–50 (10 seats)
// If someone releases their designated seat → it also joins the buffer for that day
// ─────────────────────────────────────────────────────────────────────────────

import mongoose from "mongoose";

const bufferPoolSchema = new mongoose.Schema(
  {
    // One pool record per calendar day
    date: { type: Date, required: true, unique: true },

    // Total buffer for this day (starts at 10, grows if designated seats are released)
    totalBuffer: { type: Number, default: 10 },

    // How many buffer seats are still free
    availableBuffer: { type: Number, default: 10 },

    // Actual seat numbers currently available for buffer booking
    availableSeats: {
      type: [Number],
      default: [41, 42, 43, 44, 45, 46, 47, 48, 49, 50],
    },

    // Designated seats (1–40) that were released by members and added to buffer
    releasedDesignatedSeats: { type: [Number], default: [] },
  },
  { timestamps: true }
);

const BufferPool = mongoose.model("BufferPool", bufferPoolSchema);
export default BufferPool;