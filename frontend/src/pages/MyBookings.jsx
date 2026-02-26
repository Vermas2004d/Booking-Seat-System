// ─────────────────────────────────────────────────────────────────────────────
// pages/MyBookings.jsx
// Shows the user's upcoming bookings and history
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useEffect } from "react";
import { getUpcoming, getHistory, releaseSeat } from "../utils/api.js";
import { toDisplay } from "../utils/dateUtils.js";
import toast from "react-hot-toast";

export default function MyBookings() {
  const [tab, setTab] = useState("upcoming");
  const [upcoming, setUpcoming] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [up, hist] = await Promise.all([getUpcoming(), getHistory()]);
      setUpcoming(up.data);
      setHistory(hist.data);
    } catch {
      toast.error("Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRelease = async (bookingId) => {
    try {
      await releaseSeat(bookingId);
      toast.success("Seat released successfully");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to release");
    }
  };

  const rows = tab === "upcoming" ? upcoming : history;

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200">
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-yellow-400 text-xl font-mono uppercase tracking-widest">
            My Bookings
          </h1>
          <div className="space-x-2">
            <button
              onClick={() => setTab("upcoming")}
              className={`px-3 py-1 text-xs uppercase tracking-widest rounded ${
                tab === "upcoming"
                  ? "bg-yellow-400 text-black"
                  : "bg-gray-800 text-gray-400 hover:bg-gray-700"
              }`}
            >
              Upcoming ({upcoming.length})
            </button>
            <button
              onClick={() => setTab("history")}
              className={`px-3 py-1 text-xs uppercase tracking-widest rounded ${
                tab === "history"
                  ? "bg-yellow-400 text-black"
                  : "bg-gray-800 text-gray-400 hover:bg-gray-700"
              }`}
            >
              History ({history.length})
            </button>
          </div>
        </div>
        <div className="bg-gray-800 rounded-lg overflow-hidden">
          <div className="grid grid-cols-5 gap-4 px-4 py-2 bg-gray-700 text-xs uppercase text-gray-400">
            <div>Date</div>
            <div>Seat</div>
            <div>Type</div>
            <div>Status</div>
            {tab === "upcoming" && <div>Action</div>}
          </div>
          {loading ? (
            <div className="p-8 text-center">Loading...</div>
          ) : rows.length === 0 ? (
            <div className="p-8 text-center text-gray-400">No bookings found</div>
          ) : (
            rows.map((b) => (
              <div
                key={b._id}
                className="grid grid-cols-5 gap-4 px-4 py-3 border-t border-gray-700 items-center"
              >
                <div>{toDisplay(b.bookingDate)}</div>
                <div className="text-yellow-400 font-bold">#{b.seatNumber}</div>
                <div>
                  <span
                    className={`px-2 py-0.5 text-[9px] font-mono rounded border ${
                      b.bookingType === "designated"
                        ? "text-yellow-400 border-yellow-500 bg-yellow-900"
                        : "text-green-400 border-green-500 bg-green-900"
                    }`}
                  >
                    {b.bookingType?.toUpperCase()}
                  </span>
                </div>
                <div
                  className={`${b.status === "active" ? "text-green-400" : "text-red-400"}`}
                >
                  {b.status?.toUpperCase()}
                </div>
                {tab === "upcoming" && (
                  <div>
                    {b.status === "active" && (
                      <button
                        onClick={() => handleRelease(b._id)}
                        className="px-3 py-1 text-xs text-red-400 border border-red-600 rounded hover:bg-red-600/20"
                      >
                        RELEASE
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
