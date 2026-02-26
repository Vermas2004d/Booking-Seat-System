// ─────────────────────────────────────────────────────────────────────────────
// App.jsx  –  Defines all page routes
// ─────────────────────────────────────────────────────────────────────────────

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import NavBar          from "./components/NavBar.jsx";
import Login           from "./pages/Login.jsx";
import Dashboard       from "./pages/Dashboard.jsx";
import MyBookings      from "./pages/MyBookings.jsx";
import FloorPlan       from "./pages/FloorPlan.jsx";
import AdminDashboard  from "./pages/AdminDashboard.jsx";

// ── Wrapper: only allows logged-in users ─────────────────────────────────────
function PrivateRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="text-yellow-400 font-mono text-center p-16">
        LOADING...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" />;
  if (adminOnly && user.role !== "admin") return <Navigate to="/dashboard" />;
  return children;
}

// ── All routes ────────────────────────────────────────────────────────────────
function AppRoutes() {
  const { user } = useAuth();
  const home     = user?.role === "admin" ? "/admin" : "/dashboard";

  return (
    <>
      {user && <NavBar />}
      <Routes>
        {/* Public */}
        <Route path="/login" element={user ? <Navigate to={home} /> : <Login />} />

        {/* Member pages */}
        <Route path="/dashboard"   element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/my-bookings" element={<PrivateRoute><MyBookings /></PrivateRoute>} />
        <Route path="/floor"       element={<PrivateRoute><FloorPlan /></PrivateRoute>} />

        {/* Admin only */}
        <Route path="/admin" element={<PrivateRoute adminOnly><AdminDashboard /></PrivateRoute>} />

        {/* Catch-all → redirect */}
        <Route path="*" element={<Navigate to={user ? home : "/login"} />} />
      </Routes>
    </>
  );
}

// ── Root component ────────────────────────────────────────────────────────────
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen bg-gray-900 text-gray-200">
          {/* Toast notification system */}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: "#1f2937",
                color: "#e5e7eb",
                border: "1px solid #374151",
                fontFamily: "monospace",
                fontSize: "12px",
                borderRadius: "0.5rem",
              },
              success: {
                style: {
                  borderColor: "#4ade80",
                  background: "#022c22",
                  color: "#86efac",
                },
                iconTheme: {
                  primary: "#4ade80",
                  secondary: "#022c22",
                },
              },
              error: {
                style: {
                  borderColor: "#f87171",
                  background: "#7f1d1d",
                  color: "#fca5a5",
                },
                iconTheme: {
                  primary: "#f87171",
                  secondary: "#7f1d1d",
                },
              },
            }}
          />
          <AppRoutes />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}