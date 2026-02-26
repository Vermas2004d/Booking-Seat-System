// ─────────────────────────────────────────────────────────────────────────────
// pages/Login.jsx
// ─────────────────────────────────────────────────────────────────────────────

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import toast from "react-hot-toast";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome, ${user.name.split(" ")[0]}!`);
      navigate(user.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-lg p-8">
        <div className="text-center mb-6">
          <h1 className="text-yellow-400 text-3xl font-mono font-bold tracking-widest">
            SEAT/OS
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Workspace Management System
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-300 text-xs font-mono mb-1">
              Email
            </label>
            <input
              type="email"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 bg-gray-700 text-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-yellow-400"
              placeholder="your.name@company.com"
            />
          </div>
          <div className="relative">
            <label className="block text-gray-300 text-xs font-mono mb-1">
              Password
            </label>
            <input
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 bg-gray-700 text-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-yellow-400"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-8 text-xs text-gray-400 hover:text-gray-200"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 bg-yellow-400 text-black font-bold rounded hover:bg-yellow-300 disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign in →"}
          </button>
        </form>
        <div className="mt-6 text-sm text-gray-400 bg-gray-700 p-4 rounded">
          <div className="font-mono uppercase text-yellow-400 mb-1">
            Demo credentials
          </div>
          <div>
            Admin: <span className="font-mono text-yellow-400">admin@company.com</span> / Admin@123
          </div>
          <div>
            Batch 1: <span className="font-mono text-yellow-400">squad1.member1@company.com</span> / Pass@123
          </div>
          <div>
            Batch 2: <span className="font-mono text-yellow-400">squad6.member1@company.com</span> / Pass@123
          </div>
        </div>
      </div>
    </div>
  );
}
