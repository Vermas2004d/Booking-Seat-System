// ─────────────────────────────────────────────────────────────────────────────
// models/Booking.model.js
// One document = one person's seat reservation for one specific day
// ─────────────────────────────────────────────────────────────────────────────

import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    // Which user made this booking
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // The seat number they booked (1–50)
    seatNumber: { type: Number, required: true },

    // The date this seat is reserved for (stored as midnight UTC)
    bookingDate: { type: Date, required: true },

    // "designated" = their own fixed seat on a working day
    // "buffer"     = a shared buffer seat on a non-working day
    bookingType: {
      type: String,
      enum: ["designated", "buffer"],
      required: true,
    },

    // "active" = currently booked | "released" = cancelled by the user
    status: {
      type: String,
      enum: ["active", "released"],
      default: "active",
    },

    // Timestamp when the user released/cancelled this booking
    releasedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const Booking = mongoose.model("Booking", bookingSchema);
export default Booking;