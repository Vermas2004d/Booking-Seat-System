// ─────────────────────────────────────────────────────────────────────────────
// utils/api.js
// All HTTP calls to the backend go through here
// ─────────────────────────────────────────────────────────────────────────────

import axios from "axios";

// Create a base axios instance pointing to our backend
const API = axios.create({ baseURL: "/api" });

// Attach the JWT token to every request automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Auth ──────────────────────────────────────────────────────────────────────
export const loginUser  = (email, password) => API.post("/auth/login", { email, password });
export const getMe      = ()                => API.get("/auth/me");

// ── Bookings ──────────────────────────────────────────────────────────────────
export const getStatus     = (date)        => API.get(`/bookings/status/${date}`);
export const bookSeat      = (date)        => API.post("/bookings/book", { date });
export const releaseSeat   = (bookingId)   => API.post("/bookings/release", { bookingId });
export const getUpcoming   = ()            => API.get("/bookings/my-upcoming");
export const getHistory    = ()            => API.get("/bookings/my-history");
export const getFloorPlan  = (date)        => API.get(`/bookings/floor/${date}`);

// ── Admin ─────────────────────────────────────────────────────────────────────
export const adminDashboard       = ()      => API.get("/admin/dashboard");
export const adminGetUsers        = ()      => API.get("/admin/users");
export const adminGetBookings     = (date)  => API.get(`/admin/bookings/${date}`);