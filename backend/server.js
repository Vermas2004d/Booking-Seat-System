// ─────────────────────────────────────────────────────────────────────────────
// server.js  ←  THE ENTRY POINT. Run: npm run dev
// ─────────────────────────────────────────────────────────────────────────────

import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import cron from "node-cron";

import authRoutes    from "./routes/auth.routes.js";
import bookingRoutes from "./routes/booking.routes.js";
import adminRoutes   from "./routes/admin.routes.js";
import BufferPool    from "./models/BufferPool.model.js";

// Load all variables from .env file into process.env
dotenv.config();

const app = express();

// ── Global middleware ─────────────────────────────────────────────────────────
app.use(express.json());  // parse JSON request bodies

// accept requests from the client URL specified in .env *and* from
// the default Vite port (5173).  In development the frontend usually
// runs on 5173, so the original `CLIENT_URL` value of
// `http://localhost:3000` caused CORS rejections and produced the
// "login failed" message on the UI.
const allowedOrigins = [process.env.CLIENT_URL, "http://localhost:5173"];
app.use(
  cors({
    origin: (origin, callback) => {
      // `origin` will be undefined for same‑origin requests such as
      // when the Vite proxy forwards them, so allow those as well.
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

// ── Mount routes ──────────────────────────────────────────────────────────────
app.use("/api/auth",     authRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/admin",    adminRoutes);

// Quick health check – open http://localhost:5000/api/health in browser
app.get("/api/health", (_req, res) => res.json({ status: "ok", time: new Date() }));

// ── Scheduled job: clean up buffer pool records older than 30 days ────────────
cron.schedule("0 0 * * *", async () => {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 30);
  await BufferPool.deleteMany({ date: { $lt: cutoff } });
  console.log("🧹 Old buffer pool records deleted");
});

// ── Connect to MongoDB, then start the server ─────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected successfully");
    app.listen(process.env.PORT, () => {
      console.log(`🚀 Backend running → http://localhost:${process.env.PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ Failed to connect to MongoDB:", err.message);
    process.exit(1);
  });