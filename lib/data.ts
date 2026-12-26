"use client";

import { createClient, isSupabaseConfigured } from "./supabase/client";
import type { FocusMode, FocusSession, Task } from "./supabase/types";
import {
  loadDemoSessions,
  loadDemoTasks,
  saveDemoSessions,
  saveDemoTasks,
} from "./storage";

export async function getActiveUserId(): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user?.id ?? null;
  } catch {
    return null;
  }
}

export async function fetchTasks(): Promise<{ tasks: Task[]; isGuest: boolean }> {
  const userId = await getActiveUserId();
  if (!userId) {
    return { tasks: loadDemoTasks(), isGuest: true };
  }
  const supabase = createClient();
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return { tasks: (data ?? []) as Task[], isGuest: false };
}

export async function createTask(
  title: string,
  estimatedPomodoros: number
): Promise<Task> {
  const userId = await getActiveUserId();
  if (!userId) {
    const newTask: Task = {
      id: `demo-${Date.now()}`,
      user_id: "guest",
      title: title.trim(),
      is_completed: false,
      estimated_pomodoros: estimatedPomodoros,
      created_at: new Date().toISOString(),
    };
    const next = [newTask, ...loadDemoTasks()];
    saveDemoTasks(next);
    return newTask;
  }
  const supabase = createClient();
  const { data, error } = await supabase
    .from("tasks")
    .insert({
      user_id: userId,
      title: title.trim(),
      estimated_pomodoros: estimatedPomodoros,
    })
    .select()
    .single();

  if (error) throw error;
  return data as Task;
}

export async function updateTask(
  id: string,
  patch: Partial<Pick<Task, "title" | "is_completed" | "estimated_pomodoros">>
): Promise<Task> {
  const userId = await getActiveUserId();
  if (!userId) {
    const list = loadDemoTasks();
    const updated = list.map((t) => (t.id === id ? { ...t, ...patch } : t));
    saveDemoTasks(updated);
    const found = updated.find((t) => t.id === id);
    if (!found) throw new Error("Task not found");
    return found;
  }
  const supabase = createClient();
  const { data, error } = await supabase
    .from("tasks")
    .update(patch)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data as Task;
}

export async function deleteTask(id: string): Promise<void> {
  const userId = await getActiveUserId();
  if (!userId) {
    saveDemoTasks(loadDemoTasks().filter((t) => t.id !== id));
    return;
  }
  const supabase = createClient();
  const { error } = await supabase.from("tasks").delete().eq("id", id);
  if (error) throw error;
}

export async function fetchFocusSessions(): Promise<{
  sessions: FocusSession[];
  isGuest: boolean;
}> {
  const userId = await getActiveUserId();
  if (!userId) {
    return { sessions: loadDemoSessions(), isGuest: true };
  }
  const supabase = createClient();
  const { data, error } = await supabase
    .from("focus_sessions")
    .select("*")
    .order("completed_at", { ascending: false });

  if (error) throw error;
  return { sessions: (data ?? []) as FocusSession[], isGuest: false };
}

export async function logFocusSession(params: {
  taskId: string | null;
  durationMinutes: number;
  mode: FocusMode;
}): Promise<FocusSession> {
  const userId = await getActiveUserId();
  if (!userId) {
    const newSession: FocusSession = {
      id: `demo-sess-${Date.now()}`,
      user_id: "guest",
      task_id: params.taskId,
      duration_minutes: params.durationMinutes,
      mode: params.mode,
      completed_at: new Date().toISOString(),
    };
    saveDemoSessions([newSession, ...loadDemoSessions()]);
    return newSession;
  }
  const supabase = createClient();
  const { data, error } = await supabase
    .from("focus_sessions")
    .insert({
      user_id: userId,
      task_id: params.taskId,
      duration_minutes: params.durationMinutes,
      mode: params.mode,
      completed_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw error;
  return data as FocusSession;
}
