import { useState } from "react";
import { Pencil, Trash2, MessageSquare, Calendar, User } from "lucide-react";
import type { Task } from "../types";
import { STATUS_LABELS, PRIORITY_LABELS } from "../types";
import { statusColor, priorityColor, initials, avatarColor, relativeTime, dueLabel } from "../lib/ui";

interface Props {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
  onComment: (author: string, text: string) => void;
}

export function TaskCard({ task, onEdit, onDelete, onComment }: Props) {
  const [open, setOpen] = useState(false);
  const [comment, setComment] = useState("");
  const due = dueLabel(task.due_date);

  return (
    <div className="card group p-3 transition hover:shadow-pop">
      <div className="flex items-start justify-between gap-2">
        <span className={`chip ${priorityColor(task.priority)}`}>{PRIORITY_LABELS[task.priority]}</span>
        <div className="flex gap-1 opacity-0 transition group-hover:opacity-100">
          <button onClick={onEdit} className="rounded p-1 text-ink-400 hover:bg-ink-100 hover:text-ink-700" aria-label="Edit">
            <Pencil size={14} />
          </button>
          <button onClick={onDelete} className="rounded p-1 text-ink-400 hover:bg-danger-400/10 hover:text-danger-600" aria-label="Delete">
            <Trash2 size={14} />
          </button>
        </div>
      </div>
      <h3 className="mt-2 text-sm font-semibold leading-snug text-ink-900 dark:text-ink-100">{task.title}</h3>
      {task.description && (
        <p className="mt-1 line-clamp-2 text-xs text-ink-500">{task.description}</p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className={`chip ${statusColor(task.status)}`}>{STATUS_LABELS[task.status]}</span>
        {due && (
          <span
            className={`chip ${
              due.tone === "late"
                ? "bg-danger-500/10 text-danger-600"
                : due.tone === "soon"
                ? "bg-warning-400/15 text-warning-600"
                : "bg-ink-100 text-ink-500"
            }`}
          >
            <Calendar size={12} />
            {due.text}
          </span>
        )}
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-ink-100 pt-3 dark:border-ink-800">
        <div className="flex items-center gap-2">
          <div className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-semibold text-white ${avatarColor(task.assignee)}`}>
            {initials(task.assignee)}
          </div>
          <span className="text-xs text-ink-500 dark:text-ink-400">{task.assignee}</span>
        </div>
        <button
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-1 text-xs text-ink-400 hover:text-ink-700"
        >
          <MessageSquare size={13} />
          {task.comments.length}
        </button>
      </div>

      {open && (
        <div className="mt-3 border-t border-ink-100 pt-3 dark:border-ink-800">
          <div className="mb-2 max-h-40 space-y-2 overflow-y-auto">
            {task.comments.length === 0 && (
              <p className="text-xs text-ink-400">No comments yet.</p>
            )}
            {task.comments.map((c) => (
              <div key={c.id} className="rounded-lg bg-ink-50 px-2.5 py-2 dark:bg-ink-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink-700">{c.author}</span>
                  <span className="text-[10px] text-ink-400">{relativeTime(c.created_at)}</span>
                </div>
                <p className="mt-0.5 text-xs text-ink-600">{c.text}</p>
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!comment.trim()) return;
              onComment("You", comment.trim());
              setComment("");
            }}
            className="flex gap-2"
          >
            <input
              className="input py-1.5 text-xs"
              placeholder="Write a comment…"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <button type="submit" className="btn-primary px-3 py-1.5 text-xs">
              Send
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export function TaskCardSkeleton() {
  return (
    <div className="card animate-pulse p-3">
      <div className="h-5 w-16 rounded-full bg-ink-100" />
      <div className="mt-3 h-4 w-3/4 rounded bg-ink-100" />
      <div className="mt-2 h-3 w-full rounded bg-ink-50" />
      <div className="mt-4 flex items-center justify-between">
        <div className="h-7 w-7 rounded-full bg-ink-100" />
        <div className="h-3 w-10 rounded bg-ink-100" />
      </div>
    </div>
  );
}

export function EmptyColumn({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-ink-200 py-8 text-center dark:border-ink-700">
      <User size={20} className="text-ink-300" />
      <p className="mt-2 text-xs text-ink-400 dark:text-ink-500">No tasks in {label}</p>
    </div>
  );
}
