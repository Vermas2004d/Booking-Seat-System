// ─────────────────────────────────────────────────────────────────────────────
// utils/dateUtils.js
// All date-related helper functions used across the app
// ─────────────────────────────────────────────────────────────────────────────

// Returns 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat, 7=Sun
export const getDayNumber = (date) => {
  const jsDay = new Date(date).getDay(); // JS: 0=Sun, 1=Mon, ..., 6=Sat
  return jsDay === 0 ? 7 : jsDay;
};

// Batch 1 works Mon/Tue/Wed → day numbers [1,2,3]
// Batch 2 works Thu/Fri     → day numbers [4,5]
export const getWorkingDaysForBatch = (batch) => {
  return batch === 1 ? [1, 2, 3] : [4, 5];
};

// Is the given date a working day for this batch?
export const isWorkingDayForBatch = (date, batch) => {
  const day = getDayNumber(date);
  return getWorkingDaysForBatch(batch).includes(day);
};

// Strip time from a date → returns midnight UTC Date object
export const toMidnight = (date) => {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d;
};

// Can a user still book a BUFFER seat for a given target date?
// Rule: buffer seats for TOMORROW must be booked by 3:00 PM today
//       buffer seats for TODAY can be booked any time
export const canBookBuffer = (targetDate) => {
  const now    = new Date();
  const target = toMidnight(targetDate);
  const today  = toMidnight(new Date());

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  // Booking for today → allowed any time
  if (target.getTime() === today.getTime()) return true;

  // Booking for tomorrow → only before 3 PM today
  if (target.getTime() === tomorrow.getTime()) {
    const deadline = new Date(today);
    deadline.setHours(15, 0, 0, 0); // 3:00 PM
    return now < deadline;
  }

  // Anything else (past or further future) → not allowed
  return false;
};

export const DAY_NAMES = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];