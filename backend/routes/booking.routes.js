// ─────────────────────────────────────────────────────────────────────────────
// routes/booking.routes.js
// All seat booking logic lives here
// ─────────────────────────────────────────────────────────────────────────────

import express from "express";
import Booking from "../models/Booking.model.js";
import BufferPool from "../models/BufferPool.model.js";
import { protect } from "../middleware/auth.middleware.js";
import { toMidnight, isWorkingDayForBatch, canBookBuffer, getDayNumber } from "../utils/dateUtils.js";

const router = express.Router();

// ── HELPER: get or create the buffer pool for a given date ────────────────────
// Every day starts with 10 buffer seats (41-50).
// This function makes sure that record exists in MongoDB.
const getOrCreateBufferPool = async (date) => {
  const midnight = toMidnight(date);
  let pool = await BufferPool.findOne({ date: midnight });
  if (!pool) {
    pool = await BufferPool.create({
      date:             midnight,
      totalBuffer:      10,
      availableBuffer:  10,
      availableSeats:   [41, 42, 43, 44, 45, 46, 47, 48, 49, 50],
    });
  }
  return pool;
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/bookings/status/:date
// Returns all the info the frontend needs to display the booking page for a day
// Example: GET /api/bookings/status/2025-08-04
// ─────────────────────────────────────────────────────────────────────────────
router.get("/status/:date", protect, async (req, res) => {
  try {
    const date       = toMidnight(req.params.date);
    const today      = toMidnight(new Date());
    const user       = req.user;
    const dayNumber  = getDayNumber(date); // 1=Mon ... 5=Fri

    // Reject weekends
    if (dayNumber > 5) {
      return res.json({ isWeekend: true });
    }

    const isMyWorkingDay = isWorkingDayForBatch(date, user.batch);
    const bufferPool     = await getOrCreateBufferPool(date);
    const canStillBook   = canBookBuffer(date); // for buffer deadline check

    // All active bookings on this date
    const allBookings = await Booking.find({ bookingDate: date, status: "active" })
      .populate("user", "name employeeId squad batch");

    // This user's own booking for this day (if any)
    const myBooking = allBookings.find(
      (b) => b.user._id.toString() === user._id.toString()
    );

    res.json({
      date,
      dayNumber,
      isMyWorkingDay,
      myDesignatedSeat: user.designatedSeat,
      myBooking:        myBooking || null,
      bufferPool: {
        availableBuffer: bufferPool.availableBuffer,
        totalBuffer:     bufferPool.totalBuffer,
      },
      canBookBufferToday: canStillBook,
      stats: {
        totalBooked:       allBookings.length,
        designatedBooked:  allBookings.filter((b) => b.bookingType === "designated").length,
        bufferBooked:      allBookings.filter((b) => b.bookingType === "buffer").length,
        totalAvailable:    50 - allBookings.length,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/bookings/book
// Books a seat for the logged-in user on the given date
// Body: { date: "2025-08-04" }
// ─────────────────────────────────────────────────────────────────────────────
router.post("/book", protect, async (req, res) => {
  try {
    const bookingDate = toMidnight(req.body.date);
    const today       = toMidnight(new Date());
    const user        = req.user;

    // ── Validation ──────────────────────────────────────────────────────────

    // Cannot book past dates
    if (bookingDate < today) {
      return res.status(400).json({ message: "You cannot book a seat for a past date." });
    }

    // Cannot book on weekends
    if (getDayNumber(bookingDate) > 5) {
      return res.status(400).json({ message: "No office on weekends." });
    }

    // Already have a booking for this day?
    const existing = await Booking.findOne({
      user:        user._id,
      bookingDate: bookingDate,
      status:      "active",
    });
    if (existing) {
      return res.status(400).json({ message: "You already have a seat booked for this day." });
    }

    const isMyWorkingDay = isWorkingDayForBatch(bookingDate, user.batch);

    // ── CASE 1: Working day → book their designated seat ────────────────────
    if (isMyWorkingDay) {
      if (!user.designatedSeat) {
        return res.status(400).json({ message: "You have no designated seat assigned. Contact admin." });
      }

      const booking = await Booking.create({
        user:        user._id,
        seatNumber:  user.designatedSeat,
        bookingDate: bookingDate,
        bookingType: "designated",
        status:      "active",
      });

      return res.json({
        message: `Seat #${user.designatedSeat} booked successfully!`,
        booking,
      });
    }

    // ── CASE 2: Non-working day → book from buffer pool ─────────────────────
    if (!canBookBuffer(bookingDate)) {
      return res.status(400).json({
        message: "Buffer booking deadline passed. You must book by 3:00 PM the day before.",
      });
    }

    const pool = await getOrCreateBufferPool(bookingDate);

    if (pool.availableBuffer <= 0) {
      return res.status(400).json({ message: "Sorry, all buffer seats are taken for this day." });
    }

    // Grab the first available buffer seat and remove it from the pool
    const assignedSeat       = pool.availableSeats[0];
    pool.availableSeats      = pool.availableSeats.slice(1);
    pool.availableBuffer     = pool.availableSeats.length;
    await pool.save();

    const booking = await Booking.create({
      user:        user._id,
      seatNumber:  assignedSeat,
      bookingDate: bookingDate,
      bookingType: "buffer",
      status:      "active",
    });

    res.json({
      message: `Buffer seat #${assignedSeat} booked successfully!`,
      booking,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/bookings/release
// Cancels a booking and returns the seat to the buffer pool
// Body: { bookingId: "..." }
// ─────────────────────────────────────────────────────────────────────────────
router.post("/release", protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.body.bookingId);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found." });
    }

    // Only the person who made the booking can release it
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "This is not your booking." });
    }

    if (booking.status !== "active") {
      return res.status(400).json({ message: "This booking was already released." });
    }

    // Cannot release past bookings
    const today = toMidnight(new Date());
    if (toMidnight(booking.bookingDate) < today) {
      return res.status(400).json({ message: "Cannot release a past booking." });
    }

    // Mark booking as released
    booking.status     = "released";
    booking.releasedAt = new Date();
    await booking.save();

    // Put the seat back into the buffer pool for that day
    const pool = await getOrCreateBufferPool(booking.bookingDate);
    pool.availableSeats.push(booking.seatNumber);
    pool.availableBuffer = pool.availableSeats.length;

    // If it was a designated seat, the buffer pool actually grows by 1 total
    if (booking.bookingType === "designated") {
      pool.totalBuffer += 1;
      pool.releasedDesignatedSeats.push(booking.seatNumber);
    }

    await pool.save();

    res.json({ message: "Seat released. It is now available for others.", booking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/bookings/my-upcoming
// Returns the logged-in user's upcoming active bookings
// ─────────────────────────────────────────────────────────────────────────────
router.get("/my-upcoming", protect, async (req, res) => {
  try {
    const today    = toMidnight(new Date());
    const bookings = await Booking.find({
      user:        req.user._id,
      bookingDate: { $gte: today },
      status:      "active",
    }).sort({ bookingDate: 1 });

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/bookings/my-history
// Returns the last 30 bookings (all statuses) for the logged-in user
// ─────────────────────────────────────────────────────────────────────────────
router.get("/my-history", protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .sort({ bookingDate: -1 })
      .limit(30);

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/bookings/floor/:date
// Returns a full seat map (all 50 seats) with booking status for the given date
// Used by the Floor Plan page
// ─────────────────────────────────────────────────────────────────────────────
router.get("/floor/:date", protect, async (req, res) => {
  try {
    const date     = toMidnight(req.params.date);
    const bookings = await Booking.find({ bookingDate: date, status: "active" })
      .populate("user", "name employeeId squad batch");

    const pool = await getOrCreateBufferPool(date);

    // Build a map: seatNumber → { status, bookedBy }
    const seatMap = {};
    for (let i = 1; i <= 50; i++) {
      seatMap[i] = {
        seatNumber: i,
        seatType:   i <= 40 ? "designated" : "buffer",
        status:     "available",
        bookedBy:   null,
      };
    }
    for (const b of bookings) {
      seatMap[b.seatNumber].status   = "booked";
      seatMap[b.seatNumber].bookedBy = b.user;
    }

    res.json({
      seats:         Object.values(seatMap),
      totalBookings: bookings.length,
      bufferPool: {
        availableBuffer: pool.availableBuffer,
        totalBuffer:     pool.totalBuffer,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;