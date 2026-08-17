import type { Task, TaskPriority, TaskStatus } from "../types";

export function statusColor(status: TaskStatus): string {
  switch (status) {
    case "backlog":
      return "bg-ink-100 text-ink-600";
    case "in_progress":
      return "bg-brand-100 text-brand-700";
    case "review":
      return "bg-warning-400/15 text-warning-600";
    case "done":
      return "bg-success-500/15 text-success-600";
  }
}

export function priorityColor(priority: TaskPriority): string {
  switch (priority) {
    case "low":
      return "bg-ink-100 text-ink-500";
    case "medium":
      return "bg-accent-500/10 text-accent-600";
    case "high":
      return "bg-danger-500/10 text-danger-600";
  }
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function avatarColor(name: string): string {
  const palette = [
    "bg-brand-500",
    "bg-accent-500",
    "bg-success-500",
    "bg-warning-500",
    "bg-danger-500",
    "bg-ink-500",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return palette[hash % palette.length];
}

export function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  const now = Date.now();
  const diff = Math.round((now - then) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function dueLabel(due: string | null): { text: string; tone: "soon" | "late" | "normal" } | null {
  if (!due) return null;
  const d = new Date(due);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.round((d.getTime() - today.getTime()) / 86400000);
  if (diffDays < 0) return { text: `${Math.abs(diffDays)}d overdue`, tone: "late" };
  if (diffDays === 0) return { text: "Due today", tone: "soon" };
  if (diffDays <= 3) return { text: `Due in ${diffDays}d`, tone: "soon" };
  return { text: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }), tone: "normal" };
}

export function byStatus(tasks: Task[]): Record<TaskStatus, Task[]> {
  return {
    backlog: tasks.filter((t) => t.status === "backlog"),
    in_progress: tasks.filter((t) => t.status === "in_progress"),
    review: tasks.filter((t) => t.status === "review"),
    done: tasks.filter((t) => t.status === "done"),
  };
}
