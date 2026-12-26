"use client";

import { FormEvent, useEffect, useState } from "react";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { createTask, deleteTask, fetchTasks, updateTask } from "@/lib/data";
import type { Task } from "@/lib/supabase/types";

export function TaskManager() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [estimate, setEstimate] = useState(1);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTasks()
      .then(({ tasks: data }) => setTasks(data))
      .catch(() => setError("Unable to load tasks."))
      .finally(() => setLoading(false));
  }, []);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setError(null);
    try {
      const created = await createTask(title, estimate);
      setTasks((prev) => [created, ...prev]);
      setTitle("");
      setEstimate(1);
    } catch {
      setError("Could not create task.");
    }
  }

  async function handleToggle(task: Task) {
    try {
      const updated = await updateTask(task.id, { is_completed: !task.is_completed });
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch {
      setError("Could not update task status.");
    }
  }

  async function handleSaveEdit(id: string) {
    if (!editingTitle.trim()) return;
    try {
      const updated = await updateTask(id, { title: editingTitle.trim() });
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      setEditingId(null);
      setEditingTitle("");
    } catch {
      setError("Could not rename task.");
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch {
      setError("Could not delete task.");
    }
  }

  const filtered = tasks.filter((t) => {
    if (filter === "active") return !t.is_completed;
    if (filter === "completed") return t.is_completed;
    return true;
  });

  const activeCount = tasks.filter((t) => !t.is_completed).length;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tasks</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {activeCount} active task{activeCount === 1 ? "" : "s"} remaining
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-xs font-medium">
          {(["all", "active", "completed"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg capitalize transition-colors ${
                filter === f
                  ? "bg-white dark:bg-[#141923] text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Add Task Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141923] p-3 flex flex-col sm:flex-row gap-2"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What are you focusing on next?"
          className="flex-1 px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
        />
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={1}
            max={20}
            value={estimate}
            onChange={(e) => setEstimate(Math.max(1, Number(e.target.value) || 1))}
            title="Estimated Pomodoros"
            aria-label="Estimated Pomodoros"
            className="w-16 px-2.5 py-2.5 rounded-xl text-sm text-center bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 tabular-nums"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shrink-0 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>
      </form>

      {error && (
        <p className="text-xs text-rose-500 font-medium">{error}</p>
      )}

      {/* Task List */}
      <div className="space-y-2.5">
        {loading ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141923] p-8 text-center text-sm text-slate-400">
            Loading tasks...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141923] p-8 text-center text-sm text-slate-400">
            No tasks in this view.
          </div>
        ) : (
          filtered.map((task) => (
            <div
              key={task.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141923] px-4 py-3.5 flex items-center gap-3"
            >
              <button
                type="button"
                onClick={() => void handleToggle(task)}
                aria-label={task.is_completed ? "Mark incomplete" : "Mark complete"}
                className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                  task.is_completed
                    ? "bg-emerald-500 border-emerald-500 text-white"
                    : "border-slate-300 dark:border-slate-600 hover:border-indigo-500"
                }`}
              >
                {task.is_completed && <Check className="w-3.5 h-3.5" />}
              </button>

              {editingId === task.id ? (
                <div className="flex-1 flex items-center gap-2">
                  <input
                    type="text"
                    value={editingTitle}
                    onChange={(e) => setEditingTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") void handleSaveEdit(task.id);
                      if (e.key === "Escape") setEditingId(null);
                    }}
                    className="flex-1 px-2.5 py-1 rounded-lg text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => void handleSaveEdit(task.id)}
                    className="p-1.5 text-emerald-500 hover:bg-emerald-500/10 rounded-lg"
                    aria-label="Save edit"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                    aria-label="Cancel edit"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm font-medium truncate ${
                      task.is_completed ? "line-through text-slate-400" : ""
                    }`}
                  >
                    {task.title}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                    Est. {task.estimated_pomodoros} pomodoro
                    {task.estimated_pomodoros === 1 ? "" : "s"}
                  </p>
                </div>
              )}

              {editingId !== task.id && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(task.id);
                      setEditingTitle(task.title);
                    }}
                    className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                    aria-label="Edit task"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(task.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10"
                    aria-label="Delete task"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
