// ─────────────────────────────────────────────────────────────────────────────
// pages/FloorPlan.jsx
// Visual grid of all 50 seats for a selected day
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { getFloorPlan } from "../utils/api.js";
import { getWeekDays, toYMD, toDisplay } from "../utils/dateUtils.js";
import toast from "react-hot-toast";

export default function FloorPlan() {
  const { user } = useAuth();
  const [date, setDate] = useState(toYMD(new Date()));
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hovered, setHovered] = useState(null);
  const days = getWeekDays(0);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const { data: res } = await getFloorPlan(date);
        setData(res);
      } catch {
        toast.error("Failed to load floor plan");
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [date]);

  const seatStyle = (seat) => {
    if (seat.status === "booked") {
      if (seat.bookedBy?._id === user._id)
        return { bg: "bg-green-900", border: "border-green-400", text: "text-green-400" };
      return { bg: "bg-red-900", border: "border-gray-700", text: "text-gray-400" };
    }
    if (seat.seatNumber === user.designatedSeat)
      return { bg: "bg-yellow-900", border: "border-yellow-400", text: "text-yellow-400" };
    if (seat.seatNumber > 40)
      return { bg: "bg-blue-900", border: "border-blue-700", text: "text-blue-400" };
    return { bg: "bg-gray-800", border: "border-gray-700", text: "text-gray-500" };
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 relative">
      <div className="max-w-4xl mx-auto py-8 px-4 space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-yellow-400 text-xl font-mono uppercase tracking-widest">
            Floor Plan
          </h1>
          <div className="flex space-x-2">
            {days.map((d) => (
              <button
                key={d.date}
                onClick={() => setDate(d.date)}
                disabled={d.isPast}
                className={`px-3 py-1 text-xs rounded ${
                  d.date === date
                    ? "bg-yellow-400 text-black"
                    : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                } ${d.isPast ? "opacity-40 cursor-not-allowed" : ""}`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
        <div className="text-xs text-gray-400">{toDisplay(date)}</div>
        <div className="flex flex-wrap gap-4 items-center">
          {[
            { color: "bg-green-400", label: "My Booking" },
            { color: "bg-red-400", label: "Booked" },
            { color: "bg-yellow-400", label: "My Fixed Seat" },
            { color: "bg-blue-400", label: "Buffer Zone" },
            { color: "bg-gray-400", label: "Available" },
          ].map((l) => (
            <div key={l.label} className="flex items-center gap-1 text-xs">
              <span className={`h-3 w-3 rounded ${l.color}`}></span>
              {l.label}
            </div>
          ))}
          {data && (
            <div className="ml-auto text-xs text-yellow-400">
              Occupancy: {data.totalBookings}/50
            </div>
          )}
        </div>
        {loading ? (
          <div className="text-center py-16">Loading floor plan...</div>
        ) : data && (
          <>
            <div>
              <div className="text-xs text-gray-400 mb-2">
                Zone A — Designated seats (1–40)
              </div>
              <div className="grid grid-cols-8 gap-2">
                {data.seats
                  .filter((s) => s.seatNumber <= 40)
                  .map((seat) => {
                    const c = seatStyle(seat);
                    return (
                      <div
                        key={seat.seatNumber}
                        className={`flex flex-col items-center justify-center p-2 border ${c.bg} ${c.border} hover:scale-105 transition`}
                        onMouseEnter={() => setHovered(seat)}
                        onMouseLeave={() => setHovered(null)}
                      >
                        <span className={`text-sm font-mono ${c.text}`}>{seat.seatNumber}</span>
                        {seat.status === "booked" && (
                          <span className="text-red-400 text-xs">●</span>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
            <div className="mt-6">
              <div className="text-xs text-gray-400 mb-2">
                Zone B — Buffer seats (41–50) · Available: {data.bufferPool.availableBuffer}/{data.bufferPool.totalBuffer}
              </div>
              <div className="grid grid-cols-10 gap-2">
                {data.seats
                  .filter((s) => s.seatNumber > 40)
                  .map((seat) => {
                    const c = seatStyle(seat);
                    return (
                      <div
                        key={seat.seatNumber}
                        className={`flex flex-col items-center justify-center p-2 border ${c.bg} ${c.border} hover:scale-105 transition`}
                        onMouseEnter={() => setHovered(seat)}
                        onMouseLeave={() => setHovered(null)}
                      >
                        <span className={`text-sm font-mono ${c.text}`}>{seat.seatNumber}</span>
                        {seat.status === "booked" && (
                          <span className="text-red-400 text-xs">●</span>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          </>
        )}
      </div>
      {hovered && (
        <div className="fixed bottom-6 right-6 bg-gray-800 border border-gray-700 p-4 rounded text-sm z-50 w-48">
          <div className="text-yellow-400 font-bold">Seat #{hovered.seatNumber}</div>
          <div className="text-gray-400 text-xs">{hovered.seatType?.toUpperCase()}</div>
          <div className={`text-xs ${hovered.status === "booked" ? "text-red-400" : "text-green-400"}`}>
            {hovered.status?.toUpperCase()}
          </div>
          {hovered.bookedBy && (
            <>
              <div className="text-gray-300">{hovered.bookedBy.name}</div>
              <div className="text-gray-300 text-xs">
                Squad {hovered.bookedBy.squad} · Batch {hovered.bookedBy.batch}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
