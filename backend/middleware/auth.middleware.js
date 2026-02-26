// ─────────────────────────────────────────────────────────────────────────────
// middleware/auth.middleware.js
// These functions run BEFORE your route handlers to check permissions
// ─────────────────────────────────────────────────────────────────────────────

import jwt from "jsonwebtoken";
import User from "../models/User.model.js";

// Protect any route – requires a valid JWT token in the Authorization header
// The frontend sends:  Authorization: Bearer <token>
export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not logged in. Please log in first." });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Attach the full user object to req so route handlers can use it
    req.user = await User.findById(decoded.id).select("-password");
    next(); // move to the actual route handler
  } catch {
    return res.status(401).json({ message: "Token is invalid or expired. Please log in again." });
  }
};

// Only allow admins through
export const adminOnly = (req, res, next) => {
  if (req.user?.role === "admin") return next();
  res.status(403).json({ message: "Access denied. Admin only." });
};