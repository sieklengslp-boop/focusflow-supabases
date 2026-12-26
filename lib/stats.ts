import type { FocusSession } from "./supabase/types";

export interface DailyStat {
  dateKey: string;
  label: string;
  minutes: number;
}

export function toDateKey(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  return d.toISOString().slice(0, 10);
}

export function computeFocusStats(sessions: FocusSession[]) {
  const focusOnly = sessions.filter(
    (s) => s.mode === "pomodoro" || s.mode === "deep_work"
  );

  const totalMinutes = focusOnly.reduce((sum, s) => sum + s.duration_minutes, 0);
  const totalHours = Number((totalMinutes / 60).toFixed(1));

  const todayKey = toDateKey(new Date());
  const todayMinutes = focusOnly
    .filter((s) => toDateKey(s.completed_at) === todayKey)
    .reduce((sum, s) => sum + s.duration_minutes, 0);

  const daily: DailyStat[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = toDateKey(d);
    const minutes = focusOnly
      .filter((s) => toDateKey(s.completed_at) === key)
      .reduce((sum, s) => sum + s.duration_minutes, 0);
    daily.push({
      dateKey: key,
      label: d.toLocaleDateString("en-US", { weekday: "short" }),
      minutes,
    });
  }

  const weeklyMinutes = daily.reduce((sum, d) => sum + d.minutes, 0);

  // Calculate current streak (consecutive days ending today or yesterday)
  const activeDays = new Set(focusOnly.map((s) => toDateKey(s.completed_at)));
  let streak = 0;
  const cursor = new Date();
  if (!activeDays.has(toDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (activeDays.has(toDateKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  return {
    totalMinutes,
    totalHours,
    todayMinutes,
    weeklyMinutes,
    streak,
    sessionCount: focusOnly.length,
    daily,
  };
}
