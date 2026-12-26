import type { FocusSession, Task } from "./supabase/types";

const TASKS_KEY = "focusflow_demo_tasks_v1";
const SESSIONS_KEY = "focusflow_demo_sessions_v1";

function daysAgoISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

export const DEFAULT_DEMO_TASKS: Task[] = [
  {
    id: "demo-task-1",
    user_id: "guest",
    title: "Draft weekly product roadmap",
    is_completed: false,
    estimated_pomodoros: 2,
    created_at: daysAgoISO(1),
  },
  {
    id: "demo-task-2",
    user_id: "guest",
    title: "Review pull requests & tests",
    is_completed: false,
    estimated_pomodoros: 2,
    created_at: daysAgoISO(1),
  },
  {
    id: "demo-task-3",
    user_id: "guest",
    title: "Inbox zero & daily planning",
    is_completed: true,
    estimated_pomodoros: 1,
    created_at: daysAgoISO(2),
  },
];

export const DEFAULT_DEMO_SESSIONS: FocusSession[] = [
  {
    id: "demo-sess-1",
    user_id: "guest",
    task_id: "demo-task-1",
    duration_minutes: 50,
    mode: "deep_work",
    completed_at: daysAgoISO(0),
  },
  {
    id: "demo-sess-2",
    user_id: "guest",
    task_id: "demo-task-2",
    duration_minutes: 25,
    mode: "pomodoro",
    completed_at: daysAgoISO(1),
  },
  {
    id: "demo-sess-3",
    user_id: "guest",
    task_id: "demo-task-3",
    duration_minutes: 50,
    mode: "deep_work",
    completed_at: daysAgoISO(2),
  },
  {
    id: "demo-sess-4",
    user_id: "guest",
    task_id: "demo-task-1",
    duration_minutes: 25,
    mode: "pomodoro",
    completed_at: daysAgoISO(3),
  },
];

export function loadDemoTasks(): Task[] {
  if (typeof window === "undefined") return DEFAULT_DEMO_TASKS;
  try {
    const raw = localStorage.getItem(TASKS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback to defaults
  }
  return DEFAULT_DEMO_TASKS;
}

export function saveDemoTasks(tasks: Task[]) {
  try {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage errors
  }
}

export function loadDemoSessions(): FocusSession[] {
  if (typeof window === "undefined") return DEFAULT_DEMO_SESSIONS;
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback to defaults
  }
  return DEFAULT_DEMO_SESSIONS;
}

export function saveDemoSessions(sessions: FocusSession[]) {
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  } catch {
    // Ignore storage errors
  }
}
