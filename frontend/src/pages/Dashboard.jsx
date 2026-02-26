// ─────────────────────────────────────────────────────────────────────────────
// pages/Dashboard.jsx
// Main page where members book / release their seats
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { getStatus, bookSeat, releaseSeat } from "../utils/api.js";
import { getWeekDays, toYMD, toDisplay, isWorkingDay, canBookBuffer, DAY_NAMES } from "../utils/dateUtils.js";
import toast from "react-hot-toast";

export default function Dashboard() {
  const { user } = useAuth();

  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState(toYMD(new Date()));
  const [status, setStatus] = useState(null);
  const [pageLoading, setPageLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const days = getWeekDays(weekOffset);

  useEffect(() => {
    const loadStatus = async () => {
      setPageLoading(true);
      setStatus(null);
      try {
        const { data } = await getStatus(selectedDate);
        setStatus(data);
      } catch {
        toast.error("Failed to load seat status");
      } finally {
        setPageLoading(false);
      }
    };
    loadStatus();
  }, [selectedDate]);

  const handleBook = async () => {
    setActionLoading(true);
    try {
      const { data } = await bookSeat(selectedDate);
      toast.success(data.message);
      const { data: fresh } = await getStatus(selectedDate);
      setStatus(fresh);
    } catch (err) {
      toast.error(err.response?.data?.message || "Booking failed");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRelease = async () => {
    if (!status?.myBooking) return;
    setActionLoading(true);
    try {
      const { data } = await releaseSeat(status.myBooking._id);
      toast.success(data.message);
      const { data: fresh } = await getStatus(selectedDate);
      setStatus(fresh);
    } catch (err) {
      toast.error(err.response?.data?.message || "Release failed");
    } finally {
      setActionLoading(false);
    }
  };

  const {
    isWeekend = false,
    isMyWorkingDay = false,
    myBooking = null,
    dayNumber = 0,
    bufferPool = { availableBuffer: 0, totalBuffer: 10 },
    canBookBufferToday = false,
    stats = { totalBooked: 0, designatedBooked: 0, bufferBooked: 0, totalAvailable: 50 },
  } = status ?? {};

  const hasBooking = !!myBooking;
  const bufferOk = canBookBuffer(selectedDate);
  const dayName = dayNumber ? DAY_NAMES[dayNumber] : "";

  const InfoBox = ({ label, value, valueColor }) => (
    <div className="flex flex-col items-center bg-gray-800 p-4 rounded">
      <div className="text-xs text-gray-400 uppercase">{label}</div>
      <div className={`text-lg font-bold ${valueColor || "text-white"}`}>{value}</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200">
      <div className="max-w-4xl mx-auto py-8 px-4 space-y-6">
        {/* week selector */}
        <div className="space-y-2">
          <div className="text-yellow-400 font-mono text-sm uppercase tracking-widest">
            Select a date
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setWeekOffset((w) => w - 1)}
              className="text-xs px-2 py-1 bg-gray-800 rounded hover:bg-gray-700"
            >
              ← Prev week
            </button>
            <button
              onClick={() => setWeekOffset(0)}
              className="text-xs px-2 py-1 bg-gray-800 rounded hover:bg-gray-700"
            >
              This week
            </button>
            <button
              onClick={() => setWeekOffset((w) => w + 1)}
              className="text-xs px-2 py-1 bg-gray-800 rounded hover:bg-gray-700"
            >
              Next week →
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {days.map((day) => {
              const isMyDay = isWorkingDay(day.date, user.batch);
              const isActive = day.date === selectedDate;
              return (
                <button
                  key={day.date}
                  disabled={day.isPast}
                  onClick={() => !day.isPast && setSelectedDate(day.date)}
                  className={`flex flex-col items-center p-2 w-20 rounded ${
                    isActive ? "bg-yellow-400 text-black" : "bg-gray-800 text-gray-400"
                  } ${day.isPast ? "opacity-40 cursor-not-allowed" : "hover:bg-gray-700"}`}
                >
                  <span className="text-sm">{day.label}</span>
                  <span
                    className={`h-2 w-2 rounded-full mt-1 ${
                      isMyDay ? "bg-yellow-400" : "bg-gray-600"
                    }`}
                  />
                  {day.isToday && !isActive && (
                    <span className="text-xs text-gray-400 mt-1">TODAY</span>
                  )}
                  {isMyDay && (
                    <span
                      className={`text-xs mt-1 ${
                        isActive ? "text-black" : "text-yellow-400"
                      }`}
                    >
                      WORK
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="flex gap-4 text-xs text-gray-400 mt-1">
            <div>
              <span className="text-yellow-400">●</span> Your working days
            </div>
            <div>
              <span className="text-gray-600">●</span> Non-working days (buffer)
            </div>
          </div>
        </div>

        {/* booking panel */}
        <div className="bg-gray-800 rounded-lg p-6 space-y-4">
          <div className="text-xl font-bold">{toDisplay(selectedDate)}</div>
          <div className="text-sm text-gray-400">{dayName}</div>

          {isWeekend ? (
            <div className="text-center text-red-400">⛔ Weekend — office is closed</div>
          ) : pageLoading ? (
            <div className="text-center">Loading...</div>
          ) : !status ? (
            <div className="text-center">Select a date above</div>
          ) : (
            <>
              {hasBooking ? (
                <div className="flex items-center gap-4 bg-gray-700 p-4 rounded">
                  <div className="text-4xl font-bold text-yellow-400">
                    #{myBooking.seatNumber}
                  </div>
                  <div>
                    <div className="text-lg font-bold">SEAT BOOKED ✓</div>
                    <div className="text-sm uppercase">{myBooking.bookingType} seat</div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <div className="text-lg font-semibold">NO BOOKING YET</div>
                  <div className="text-sm">Use the button below to reserve your seat</div>
                </div>
              )}

              <div className="grid grid-cols-3 gap-4 mt-4">
                <InfoBox label="Your fixed seat" value={`#${user.designatedSeat}`} valueColor="text-yellow-400" />
                <InfoBox
                  label="Day type"
                  value={isMyWorkingDay ? "WORKING" : "NON-WORK"}
                  valueColor={isMyWorkingDay ? "text-yellow-400" : "text-gray-400"}
                />
                <InfoBox
                  label="Buffer left"
                  value={bufferPool.availableBuffer}
                  valueColor={
                    bufferPool.availableBuffer > 3
                      ? "text-green-400"
                      : "text-red-400"
                  }
                />
              </div>

              {!isMyWorkingDay && !hasBooking && bufferOk && (
                <div className="mt-4 text-yellow-400 text-center">
                  ⏰ DEADLINE: Buffer seats for tomorrow must be booked <strong>by 3:00 PM today</strong>
                </div>
              )}
              {!isMyWorkingDay && !hasBooking && !bufferOk && (
                <div className="mt-4 text-red-400 text-center">
                  ⛔ Booking deadline has passed (must book by 3 PM the day before)
                </div>
              )}

              <div className="mt-6 flex justify-center">
                {!hasBooking ? (
                  <button
                    onClick={handleBook}
                    disabled={actionLoading}
                    className="px-6 py-2 bg-yellow-400 text-black font-bold rounded hover:bg-yellow-300 disabled:opacity-50"
                  >
                    {actionLoading ? "Working..." : isMyWorkingDay ? "BOOK MY SEAT" : bufferOk ? "BOOK BUFFER" : "CLOSED"}
                  </button>
                ) : (
                  <button
                    onClick={handleRelease}
                    disabled={actionLoading}
                    className="px-6 py-2 bg-red-500 text-white font-bold rounded hover:bg-red-400 disabled:opacity-50"
                  >
                    {actionLoading ? "Working..." : "RELEASE SEAT"}
                  </button>
                )}
              </div>
            </>
          )}
        </div>

      </div>
    </div>
  );
}
