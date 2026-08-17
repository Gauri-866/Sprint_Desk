import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { Bell, CheckCircle2, Clock, AlertTriangle, MessageSquare, Pencil, CheckCheck } from "lucide-react";
import { useNotifications, useUnreadCount } from "../store/notifications";
import { useBoard } from "../store/board";
import { relativeTime } from "../lib/ui";

interface NotifItem {
  id: string;
  type: "due" | "complete" | "comment" | "update";
  title: string;
  body: string;
  time: string;
  taskId?: string;
}

export function Notifications() {
  const items = useNotifications((s) => s.items);
  const markAllRead = useNotifications((s) => s.markAllRead);
  const unread = useUnreadCount();
  const tasks = useBoard((s) => s.tasks);

  useEffect(() => {
    markAllRead();
  }, [markAllRead]);

  const grouped = useMemo(() => groupByDay(items), [items]);

  if (tasks.length === 0) {
    return (
      <div className="card flex items-center justify-center py-16 text-sm text-ink-400 dark:text-ink-500">
        No notifications yet. Create or load tasks to see activity.
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="card flex flex-col items-center justify-center gap-2 py-16 text-center">
        <Bell size={28} className="text-ink-300" />
        <p className="text-sm text-ink-400">You're all caught up!</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-ink-500 dark:text-ink-400">
          <Bell size={16} />
          {items.length} notification{items.length === 1 ? "" : "s"}
          {unread > 0 && (
            <span className="chip bg-danger-500/10 text-danger-600">{unread} unread</span>
          )}
        </div>
        <button onClick={markAllRead} className="btn-ghost text-xs">
          <CheckCheck size={14} />
          Mark all read
        </button>
      </div>
      {Object.entries(grouped).map(([day, dayItems]) => (
        <div key={day}>
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-400">{day}</h2>
          <div className="space-y-2">
            {dayItems.map((n) => (
              <NotifRow key={n.id} n={n} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function NotifRow({ n }: { n: NotifItem }) {
  const icons: Record<NotifItem["type"], React.ReactNode> = {
    due: <AlertTriangle size={16} className="text-warning-600" />,
    complete: <CheckCircle2 size={16} className="text-success-600" />,
    comment: <MessageSquare size={16} className="text-brand-600" />,
    update: <Pencil size={16} className="text-ink-500" />,
  };
  const bgs: Record<NotifItem["type"], string> = {
    due: "bg-warning-400/10",
    complete: "bg-success-500/10",
    comment: "bg-brand-50 dark:bg-brand-600/10",
    update: "bg-ink-50 dark:bg-ink-800",
  };

  return (
    <Link
      to="/board"
      className={`card flex items-start gap-3 p-3 transition hover:shadow-pop ${bgs[n.type]}`}
    >
      <div className="mt-0.5">{icons[n.type]}</div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-ink-900 dark:text-ink-100">{n.title}</p>
        <p className="text-xs text-ink-500 dark:text-ink-400">{n.body}</p>
      </div>
      <span className="flex items-center gap-1 whitespace-nowrap text-[11px] text-ink-400">
        <Clock size={11} />
        {relativeTime(n.time)}
      </span>
    </Link>
  );
}

function groupByDay(items: NotifItem[]): Record<string, NotifItem[]> {
  const groups: Record<string, NotifItem[]> = {};
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  for (const n of items) {
    const d = new Date(n.time);
    d.setHours(0, 0, 0, 0);
    let key: string;
    if (d.getTime() === today.getTime()) key = "Today";
    else if (d.getTime() === yesterday.getTime()) key = "Yesterday";
    else key = d.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
    (groups[key] ??= []).push(n);
  }
  return groups;
}
