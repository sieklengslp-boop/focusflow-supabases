"use client";

import { useEffect, useMemo, useState } from "react";
import { Clock, Flame, Target, Timer } from "lucide-react";
import { MODE_CONFIG } from "@/lib/constants";
import { fetchFocusSessions } from "@/lib/data";
import { computeFocusStats } from "@/lib/stats";
import type { FocusSession } from "@/lib/supabase/types";

export function StatsDashboard() {
  const [sessions, setSessions] = useState<FocusSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFocusSessions()
      .then(({ sessions: data }) => setSessions(data))
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => computeFocusStats(sessions), [sessions]);
  const maxMinutes = Math.max(60, ...stats.daily.map((d) => d.minutes));

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Focus Stats</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Track your daily deep work minutes, total hours, and active streak.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141923] p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Today</span>
            <Timer className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="text-2xl font-bold tabular-nums">{stats.todayMinutes}m</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141923] p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Last 7 Days</span>
            <Target className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-bold tabular-nums">{stats.weeklyMinutes}m</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141923] p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Total Hours</span>
            <Clock className="w-4 h-4 text-violet-500" />
          </div>
          <p className="text-2xl font-bold tabular-nums">{stats.totalHours}h</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141923] p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Current Streak</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold tabular-nums">
            {stats.streak} day{stats.streak === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      {/* 7-Day Bar Chart */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141923] p-6">
        <h2 className="text-sm font-semibold mb-1">Weekly Focus Minutes</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
          Completed Pomodoro and Deep Work sessions over the last 7 days
        </p>

        <div className="h-52 flex items-end justify-between gap-2 sm:gap-4">
          {stats.daily.map((day, idx) => {
            const pct = Math.max(4, Math.round((day.minutes / maxMinutes) * 100));
            const isToday = idx === stats.daily.length - 1;
            return (
              <div key={day.dateKey} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                  {day.minutes}m
                </span>
                <div className="w-full max-w-12 flex-1 flex items-end">
                  <div
                    className={`w-full rounded-t-xl transition-all duration-300 ${
                      isToday
                        ? "bg-indigo-500"
                        : day.minutes > 0
                        ? "bg-indigo-500/45 dark:bg-indigo-400/35"
                        : "bg-slate-100 dark:bg-slate-800"
                    }`}
                    style={{ height: `${day.minutes === 0 ? 4 : pct}%` }}
                  />
                </div>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Session History */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141923] p-6">
        <h2 className="text-sm font-semibold mb-4">Recent Sessions</h2>
        {loading ? (
          <p className="text-xs text-slate-400">Loading sessions...</p>
        ) : sessions.length === 0 ? (
          <p className="text-xs text-slate-400">
            No sessions logged yet. Complete a timer block to see your history here.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {sessions.slice(0, 12).map((session) => (
              <div
                key={session.id}
                className="py-3 flex items-center justify-between gap-4 text-sm"
              >
                <div>
                  <p className="font-medium">{MODE_CONFIG[session.mode]?.label ?? session.mode}</p>
                  <p className="text-xs text-slate-400">
                    {new Date(session.completed_at).toLocaleString()}
                  </p>
                </div>
                <span className="font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                  {session.duration_minutes} min
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
