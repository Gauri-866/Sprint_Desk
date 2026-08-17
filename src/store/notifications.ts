import { create } from "zustand";
import { useBoard } from "./board";

interface NotificationItem {
  id: string;
  type: "due" | "complete" | "comment" | "update";
  title: string;
  body: string;
  time: string;
  taskId?: string;
}

interface NotificationState {
  items: NotificationItem[];
  unread: number;
  lastSeen: number;
  loaded: boolean;
  load: () => void;
  markAllRead: () => void;
}

function buildNotifications(): NotificationItem[] {
  const tasks = useBoard.getState().tasks;
  const out: NotificationItem[] = [];
  const now = Date.now();

  for (const t of tasks) {
    if (t.due_date && t.status !== "done") {
      const due = new Date(t.due_date).getTime();
      const diffDays = Math.round((due - now) / 86400000);
      if (diffDays < 0) {
        out.push({
          id: `${t.id}-due`,
          type: "due",
          title: "Task overdue",
          body: `"${t.title}" assigned to ${t.assignee} is ${Math.abs(diffDays)}d overdue.`,
          time: t.updated_at,
          taskId: t.id,
        });
      } else if (diffDays <= 3) {
        out.push({
          id: `${t.id}-soon`,
          type: "due",
          title: "Due soon",
          body: `"${t.title}" is due in ${diffDays}d.`,
          time: t.updated_at,
          taskId: t.id,
        });
      }
    }

    if (t.status === "done") {
      out.push({
        id: `${t.id}-done`,
        type: "complete",
        title: "Task completed",
        body: `"${t.title}" was marked as done.`,
        time: t.updated_at,
        taskId: t.id,
      });
    }

    for (const c of t.comments) {
      out.push({
        id: `${t.id}-c-${c.id}`,
        type: "comment",
        title: "New comment",
        body: `${c.author} commented on "${t.title}"`,
        time: c.created_at,
        taskId: t.id,
      });
    }

    if (now - new Date(t.updated_at).getTime() < 2 * 86400000 && t.status !== "done") {
      out.push({
        id: `${t.id}-update`,
        type: "update",
        title: "Task updated",
        body: `"${t.title}" was recently updated.`,
        time: t.updated_at,
        taskId: t.id,
      });
    }
  }

  return out.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
}

export const useNotifications = create<NotificationState>((set, get) => ({
  items: [],
  unread: 0,
  lastSeen: Date.now(),
  loaded: false,

  load: () => {
    const items = buildNotifications();
    const lastSeen = get().lastSeen;
    const unread = items.filter((n) => new Date(n.time).getTime() > lastSeen).length;
    set({ items, unread, loaded: true });
  },

  markAllRead: () => set({ unread: 0, lastSeen: Date.now() }),
}));

export function useUnreadCount(): number {
  return useNotifications((s) => s.unread);
}
