import { useMemo, useState } from "react";
import { Sparkles, Loader2, AlertTriangle } from "lucide-react";
import { useBoard } from "../store/board";
import { STATUS_LABELS, STATUS_ORDER, type TaskStatus } from "../types";
import { TaskCard, TaskCardSkeleton, EmptyColumn } from "../components/TaskCard";
import { TaskModal } from "../components/TaskModal";
import { statusColor } from "../lib/ui";
import type { Task, TaskInput } from "../types";

export function Board() {
  const tasks = useBoard((s) => s.tasks);
  const loading = useBoard((s) => s.loading);
  const error = useBoard((s) => s.error);
  const loaded = useBoard((s) => s.loaded);
  const moveTask = useBoard((s) => s.moveTask);
  const editTask = useBoard((s) => s.editTask);
  const removeTask = useBoard((s) => s.removeTask);
  const comment = useBoard((s) => s.comment);
  const seed = useBoard((s) => s.seed);

  const [dragId, setDragId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<TaskStatus | null>(null);
  const [editing, setEditing] = useState<Task | null>(null);

  const grouped = useMemo(() => {
    const g: Record<TaskStatus, Task[]> = { backlog: [], in_progress: [], review: [], done: [] };
    for (const t of tasks) g[t.status].push(t);
    return g;
  }, [tasks]);

  const onDrop = (status: TaskStatus) => {
    if (dragId) {
      const t = tasks.find((x) => x.id === dragId);
      if (t && t.status !== status) void moveTask(dragId, status);
    }
    setDragId(null);
    setDragOver(null);
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="flex items-center gap-2 rounded-lg bg-danger-500/10 px-4 py-3 text-sm text-danger-600">
          <AlertTriangle size={16} />
          {error}
        </div>
      )}

      {loaded && tasks.length === 0 && !loading && (
        <div className="card flex flex-col items-center justify-center gap-3 px-6 py-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
            <Sparkles size={22} />
          </div>
            <div>
            <h3 className="text-base font-semibold text-ink-900 dark:text-ink-100">No tasks yet</h3>
            <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">Create a task or load sample tasks to populate your board.</p>
          </div>
          <button className="btn-primary" onClick={() => void seed()}>
            <Sparkles size={16} />
            Load sample tasks
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {STATUS_ORDER.map((status) => (
          <div
            key={status}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(status);
            }}
            onDragLeave={() => setDragOver((s) => (s === status ? null : s))}
            onDrop={() => onDrop(status)}
            className={`flex flex-col rounded-xl border bg-ink-50/50 p-3 transition dark:bg-ink-900/50 ${
              dragOver === status
                ? "border-brand-400 bg-brand-50/40 ring-2 ring-brand-200 dark:bg-brand-600/10"
                : "border-ink-200 dark:border-ink-800"
            }`}
          >
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className={`chip ${statusColor(status)}`}>{STATUS_LABELS[status]}</span>
                <span className="text-xs font-medium text-ink-400">{grouped[status].length}</span>
              </div>
            </div>
            <div className="flex flex-1 flex-col gap-3">
              {loading && tasks.length === 0 ? (
                <>
                  <TaskCardSkeleton />
                  <TaskCardSkeleton />
                </>
              ) : grouped[status].length === 0 ? (
                <EmptyColumn label={STATUS_LABELS[status].toLowerCase()} />
              ) : (
                grouped[status].map((task) => (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={() => setDragId(task.id)}
                    onDragEnd={() => {
                      setDragId(null);
                      setDragOver(null);
                    }}
                    className={`cursor-grab transition ${dragId === task.id ? "opacity-40" : ""}`}
                  >
                    <TaskCard
                      task={task}
                      onEdit={() => setEditing(task)}
                      onDelete={() => void removeTask(task.id)}
                      onComment={(author, text) => void comment(task.id, author, text)}
                    />
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      {loading && tasks.length > 0 && (
        <div className="flex items-center justify-center gap-2 py-2 text-xs text-ink-400">
          <Loader2 size={14} className="animate-spin" />
          Syncing…
        </div>
      )}

      {editing && (
        <TaskModal
          title="Edit Task"
          initial={editing}
          onClose={() => setEditing(null)}
          onSubmit={async (input: TaskInput) => {
            await editTask(editing.id, input);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}
