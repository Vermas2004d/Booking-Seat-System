// ─────────────────────────────────────────────────────────────────────────────
// pages/AdminDashboard.jsx
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useEffect } from "react";
import { adminDashboard, adminGetUsers, adminGetBookings } from "../utils/api.js";
import { getWeekDays, toYMD, toDisplay } from "../utils/dateUtils.js";
import toast from "react-hot-toast";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [date, setDate] = useState(toYMD(new Date()));
  const [tab, setTab] = useState("overview");
  const days = getWeekDays(0);

  useEffect(() => {
    adminDashboard()
      .then((r) => setStats(r.data))
      .catch(() => toast.error("Failed to load stats"));
    adminGetUsers()
      .then((r) => setUsers(r.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (tab === "bookings") {
      adminGetBookings(date).then((r) => setBookings(r.data)).catch(() => {});
    }
  }, [tab, date]);

  const batch1 = users.filter((u) => u.batch === 1);
  const batch2 = users.filter((u) => u.batch === 2);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200">
      <div className="max-w-6xl mx-auto py-8 px-4">
        <h1 className="text-yellow-400 text-xl font-mono uppercase tracking-widest mb-6">
          Admin Dashboard
        </h1>

        {stats && (
          <div className="grid grid-cols-4 gap-4 mb-6">
            {[
              { label: "TOTAL BOOKED TODAY", value: stats.today.totalBooked },
              { label: "DESIGNATED BOOKED", value: stats.today.designatedBooked },
              { label: "BUFFER USED", value: stats.today.bufferBooked },
              { label: "BUFFER REMAINING", value: stats.today.bufferAvailable },
            ].map((c) => (
              <div key={c.label} className="bg-gray-800 p-4 rounded">
                <div className="text-xs text-gray-400 uppercase">{c.label}</div>
                <div className="text-3xl font-bold text-yellow-400">{c.value}</div>
              </div>
            ))}
          </div>
        )}

        <div className="flex space-x-2 mb-6">
          {[
            "overview",
            "bookings",
            "users",
          ].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 text-xs uppercase tracking-widest rounded ${
                tab === t ? "bg-yellow-400 text-black" : "bg-gray-800 text-gray-400 hover:bg-gray-700"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === "overview" && (
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { label: "BATCH 1", days: "MON · TUE · WED", members: batch1, squads: [1, 2, 3, 4, 5] },
              { label: "BATCH 2", days: "THU · FRI", members: batch2, squads: [6, 7, 8, 9, 10] },
            ].map((b) => (
              <div key={b.label} className="bg-gray-800 p-6 rounded">
                <div className="flex items-baseline mb-4">
                  <div className="text-lg font-bold text-yellow-400">{b.label}</div>
                  <div className="text-xs text-gray-400 ml-2">{b.days}</div>
                  <div className="text-xs text-gray-500 ml-auto">
                    {b.members.length} members
                  </div>
                </div>
                {b.squads.map((sq) => {
                  const members = b.members.filter((u) => u.squad === sq);
                  return (
                    <div key={sq} className="mb-4">
                      <div className="text-xs text-gray-400 mb-1">Squad {sq}</div>
                      <div className="flex flex-wrap gap-2">
                        {members.map((m) => (
                          <div
                            key={m._id}
                            className="bg-gray-700 border border-gray-600 px-2 py-1 rounded flex items-center gap-2"
                          >
                            <span className="text-yellow-400 font-mono text-xs">
                              #{m.designatedSeat}
                            </span>
                            <span className="text-gray-400 font-mono text-xs">
                              {m.name.split(" ").slice(-2).join(" ")}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        {tab === "bookings" && (
          <>
            <div className="flex items-center gap-2 mb-4">
              {days.map((d) => (
                <button
                  key={d.date}
                  onClick={() => setDate(d.date)}
                  className={`px-3 py-1 text-xs rounded ${
                    d.date === date
                      ? "bg-yellow-400 text-black"
                      : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                  }`}
                >
                  {d.label}
                </button>
              ))}
              <span className="text-xs text-gray-400 ml-4">
                {toDisplay(date)}
              </span>
            </div>
            <div className="bg-gray-800 rounded-lg overflow-hidden">
              <div className="grid grid-cols-5 gap-4 px-4 py-2 bg-gray-700 text-xs uppercase text-gray-400">
                {[
                  "Employee",
                  "Seat",
                  "Type",
                  "Status",
                  "Booked at",
                ].map((h) => (
                  <div key={h}>{h}</div>
                ))}
              </div>
              {bookings.length === 0 ? (
                <div className="p-8 text-center text-gray-400">
                  No bookings for this date
                </div>
              ) : (
                bookings.map((b) => (
                  <div
                    key={b._id}
                    className="grid grid-cols-5 gap-4 px-4 py-3 border-t border-gray-700 items-center"
                  >
                    <div>
                      <div className="text-gray-200 text-sm font-mono">
                        {b.user?.name}
                      </div>
                      <div className="text-gray-500 text-xs font-mono">
                        {b.user?.employeeId} · SQ{b.user?.squad}
                      </div>
                    </div>
                    <div className="text-yellow-400 font-bold">
                      #{b.seatNumber}
                    </div>
                    <div>
                      <span
                        className={`px-2 py-0.5 text-[9px] font-mono rounded border ${
                          b.bookingType === "buffer"
                            ? "text-green-400 border-green-500 bg-green-900"
                            : "text-yellow-400 border-yellow-500 bg-yellow-900"
                        }`}
                      >
                        {b.bookingType?.toUpperCase()}
                      </span>
                    </div>
                    <div className={`${b.status === "active" ? "text-green-400" : "text-red-400"}`}>
                      {b.status?.toUpperCase()}
                    </div>
                    <div className="text-gray-500 text-xs">
                      {new Date(b.createdAt).toLocaleTimeString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {tab === "users" && (
          <div className="bg-gray-800 rounded-lg overflow-hidden">
            <div className="grid grid-cols-6 gap-4 px-4 py-2 bg-gray-700 text-xs uppercase text-gray-400">
              {[
                "Name",
                "Emp ID",
                "Squad",
                "Batch",
                "Seat",
                "Working days",
              ].map((h) => (
                <div key={h}>{h}</div>
              ))}
            </div>
            {users
              .filter((u) => u.role !== "admin")
              .map((u) => (
                <div
                  key={u._id}
                  className="grid grid-cols-6 gap-4 px-4 py-3 border-t border-gray-700 items-center"
                >
                  <div>{u.name}</div>
                  <div className="text-yellow-400">{u.employeeId}</div>
                  <div>Sq-{u.squad}</div>
                  <div className={`${u.batch === 1 ? "text-blue-400" : "text-yellow-400"}`}>
                    Batch {u.batch}
                  </div>
                  <div className="text-yellow-400 font-bold">
                    #{u.designatedSeat}
                  </div>
                  <div className="text-xs">
                    {u.batch === 1 ? "Mon · Tue · Wed" : "Thu · Fri"}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
