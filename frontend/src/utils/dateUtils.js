// ─────────────────────────────────────────────────────────────────────────────
// utils/dateUtils.js  (frontend)
// ─────────────────────────────────────────────────────────────────────────────

import { format, addDays, startOfDay } from "date-fns";

export const DAY_NAMES  = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const DAY_SHORT  = ["", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// 1=Mon … 7=Sun
export const getDayNum = (date) => {
  const d = new Date(date).getDay();
  return d === 0 ? 7 : d;
};

export const toYMD = (date) => format(new Date(date), "yyyy-MM-dd");

export const toDisplay = (date) => format(new Date(date), "EEE, MMM d yyyy");

// Is this date a working day for the given batch?
export const isWorkingDay = (date, batch) => {
  const day = getDayNum(date);
  return batch === 1 ? [1, 2, 3].includes(day) : [4, 5].includes(day);
};

// Build Mon–Fri for the week that is `weekOffset` weeks from today
// weekOffset 0 = this week, 1 = next week, -1 = last week
export const getWeekDays = (weekOffset = 0) => {
  const today  = new Date();
  const monday = new Date(today);
  // Find this week's Monday
  const diff   = today.getDay() === 0 ? -6 : 1 - today.getDay();
  monday.setDate(today.getDate() + diff + weekOffset * 7);

  return Array.from({ length: 5 }, (_, i) => {
    const d = addDays(monday, i);
    return {
      date:    toYMD(d),
      label:   format(d, "EEE d"),
      dayNum:  getDayNum(d),
      isToday: toYMD(d) === toYMD(today),
      isPast:  startOfDay(d) < startOfDay(today),
    };
  });
};

// Can the user still book a buffer seat for targetDate?
// Rule: buffer for tomorrow must be booked before 3 PM today
export const canBookBuffer = (targetDate) => {
  const now      = new Date();
  const target   = startOfDay(new Date(targetDate));
  const today    = startOfDay(now);
  const tomorrow = addDays(today, 1);

  if (target.getTime() === today.getTime())     return true;
  if (target.getTime() === tomorrow.getTime()) {
    const deadline = new Date(today);
    deadline.setHours(15, 0, 0, 0);
    return now < deadline;
  }
  return false;
};