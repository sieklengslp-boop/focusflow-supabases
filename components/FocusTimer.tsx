"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { MODE_CONFIG, playCompletionChime } from "@/lib/constants";
import { fetchTasks, logFocusSession, updateTask } from "@/lib/data";
import type { FocusMode, Task } from "@/lib/supabase/types";

const RING_RADIUS = 112;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function FocusTimer() {
  const [mode, setMode] = useState<FocusMode>("pomodoro");
  const [customMinutes, setCustomMinutes] = useState<number>(MODE_CONFIG.pomodoro.minutes);
  const [secondsLeft, setSecondsLeft] = useState<number>(MODE_CONFIG.pomodoro.minutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTaskId, setSelectedTaskId] = useState<string>("");
  const [isGuest, setIsGuest] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const totalSeconds = Math.max(60, customMinutes * 60);

  useEffect(() => {
    fetchTasks()
      .then(({ tasks: loaded, isGuest: guest }) => {
        setTasks(loaded);
        setIsGuest(guest);
        const firstActive = loaded.find((t) => !t.is_completed);
        if (firstActive) setSelectedTaskId(firstActive.id);
      })
      .catch(() => setStatusMessage("Could not load tasks."));
  }, []);

  useEffect(() => {
    if (!isRunning) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          setIsRunning(false);
          void handleSessionComplete(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning]);

  const progress = useMemo(() => {
    return Math.min(1, Math.max(0, (totalSeconds - secondsLeft) / totalSeconds));
  }, [secondsLeft, totalSeconds]);

  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - progress);
  const activeTask = tasks.find((t) => t.id === selectedTaskId);
  const openTasks = tasks.filter((t) => !t.is_completed);

  function selectMode(nextMode: FocusMode) {
    setIsRunning(false);
    setMode(nextMode);
    const mins = MODE_CONFIG[nextMode].minutes;
    setCustomMinutes(mins);
    setSecondsLeft(mins * 60);
    setStatusMessage(null);
  }

  function applyCustomDuration(mins: number) {
    const safe = Math.min(180, Math.max(1, Math.round(mins)));
    setIsRunning(false);
    setCustomMinutes(safe);
    setSecondsLeft(safe * 60);
  }

  function handleReset() {
    setIsRunning(false);
    setSecondsLeft(totalSeconds);
    setStatusMessage(null);
  }

  async function handleSessionComplete(earlyFinish: boolean) {
    if (soundEnabled) playCompletionChime();

    const elapsedMinutes = earlyFinish
      ? Math.max(1, Math.round((totalSeconds - secondsLeft) / 60))
      : customMinutes;

    if (MODE_CONFIG[mode].isFocus) {
      try {
        await logFocusSession({
          taskId: selectedTaskId || null,
          durationMinutes: elapsedMinutes,
          mode,
        });
        setStatusMessage(`Saved ${elapsedMinutes} min ${MODE_CONFIG[mode].label} session.`);
      } catch {
        setStatusMessage("Session finished, but could not save to database.");
      }
    } else {
      setStatusMessage("Break complete. Ready for your next focus block.");
    }

    setSecondsLeft(totalSeconds);
  }

  async function handleCompleteTask() {
    if (!activeTask) return;
    try {
      const updated = await updateTask(activeTask.id, { is_completed: true });
      const nextList = tasks.map((t) => (t.id === updated.id ? updated : t));
      setTasks(nextList);
      const nextOpen = nextList.find((t) => !t.is_completed);
      setSelectedTaskId(nextOpen?.id ?? "");
      setStatusMessage(`Completed "${activeTask.title}".`);
    } catch {
      setStatusMessage("Failed to update task.");
    }
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const isFocus = MODE_CONFIG[mode].isFocus;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      {/* Guest Banner */}
      {isGuest && (
        <div className="rounded-2xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/80 dark:bg-indigo-500/10 px-4 py-3 text-xs text-indigo-800 dark:text-indigo-200 flex items-center justify-between gap-3">
          <span>Previewing in guest mode. Sessions save locally in your browser.</span>
          <Link href="/login" className="font-semibold underline shrink-0">
            Sign in to sync
          </Link>
        </div>
      )}

      {/* Main Card */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141923] p-6 sm:p-8 shadow-sm">
        {/* Mode Switcher */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 mb-8">
          {(Object.keys(MODE_CONFIG) as FocusMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => selectMode(m)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                mode === m
                  ? "bg-white dark:bg-[#141923] text-indigo-600 dark:text-indigo-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {MODE_CONFIG[m].label}
            </button>
          ))}
        </div>

        {/* Circular Progress Ring */}
        <div className="relative w-64 h-64 sm:w-72 sm:h-72 mx-auto flex items-center justify-center mb-6">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 260 260" aria-hidden="true">
            <circle
              cx="130"
              cy="130"
              r={RING_RADIUS}
              fill="none"
              strokeWidth="10"
              className="stroke-slate-100 dark:stroke-slate-800"
            />
            <circle
              cx="130"
              cy="130"
              r={RING_RADIUS}
              fill="none"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={strokeDashoffset}
              className={`transition-[stroke-dashoffset] duration-300 ${
                isFocus ? "stroke-indigo-500" : "stroke-emerald-500"
              }`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-1">
              {isRunning ? (isFocus ? "Focusing" : "Resting") : MODE_CONFIG[mode].label}
            </span>
            <span className="text-6xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
              {mm}:{ss}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 px-6">
              {MODE_CONFIG[mode].description}
            </span>
          </div>
        </div>

        {/* Active Task Picker */}
        <div className="mb-6 space-y-2">
          <label
            htmlFor="active-task-select"
            className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 text-center"
          >
            Active Task
          </label>
          <div className="flex items-center gap-2">
            <select
              id="active-task-select"
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(e.target.value)}
              className="flex-1 px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            >
              <option value="">No task linked</option>
              {openTasks.map((task) => (
                <option key={task.id} value={task.id}>
                  {task.title}
                </option>
              ))}
            </select>
            {activeTask && (
              <button
                type="button"
                onClick={() => void handleCompleteTask()}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-emerald-500 hover:border-emerald-500/40 transition-colors"
                title="Mark active task complete"
                aria-label="Mark active task complete"
              >
                <Check className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            aria-label="Reset timer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setStatusMessage(null);
              setIsRunning((r) => !r);
            }}
            className={`px-9 py-3.5 rounded-2xl text-white font-semibold text-sm flex items-center gap-2 shadow-md transition-all ${
              isFocus
                ? "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/20"
                : "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20"
            }`}
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isRunning ? "Pause" : secondsLeft < totalSeconds ? "Resume" : "Start"}</span>
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            aria-label={soundEnabled ? "Mute alert sound" : "Enable alert sound"}
            title={soundEnabled ? "Sound alert on" : "Sound alert off"}
          >
            {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
        </div>

        {/* Finish Early & Custom Minutes */}
        <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <label htmlFor="custom-mins">Minutes:</label>
            <input
              id="custom-mins"
              type="number"
              min={1}
              max={180}
              value={customMinutes}
              onChange={(e) => applyCustomDuration(Number(e.target.value) || 25)}
              className="w-16 px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-center tabular-nums"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setIsRunning(false);
              void handleSessionComplete(true);
            }}
            className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Finish & log session now
          </button>
        </div>

        {statusMessage && (
          <p className="mt-4 text-center text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {statusMessage}
          </p>
        )}
      </div>
    </div>
  );
}
