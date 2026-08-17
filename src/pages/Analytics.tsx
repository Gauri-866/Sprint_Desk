import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
  Legend,
} from "recharts";
import { useBoard } from "../store/board";
import { PRIORITY_LABELS, STATUS_LABELS, STATUS_ORDER } from "../types";
import { avatarColor, initials } from "../lib/ui";

export function Analytics() {
  const tasks = useBoard((s) => s.tasks);

  const byPriority = useMemo(
    () =>
      (["high", "medium", "low"] as const).map((p) => ({
        name: PRIORITY_LABELS[p],
        value: tasks.filter((t) => t.priority === p).length,
        fill: p === "high" ? "#ef4444" : p === "medium" ? "#06b6d4" : "#8492a6",
      })),
    [tasks],
  );

  const statusProgress = useMemo(
    () =>
      STATUS_ORDER.map((s) => ({
        name: STATUS_LABELS[s],
        value: tasks.filter((t) => t.status === s).length,
        fill: s === "done" ? "#10b981" : s === "in_progress" ? "#1d77f5" : s === "review" ? "#f59e0b" : "#8492a6",
      })),
    [tasks],
  );

  const byAssignee = useMemo(() => {
    const map = new Map<string, { total: number; done: number }>();
    for (const t of tasks) {
      const cur = map.get(t.assignee) ?? { total: 0, done: 0 };
      cur.total += 1;
      if (t.status === "done") cur.done += 1;
      map.set(t.assignee, cur);
    }
    return Array.from(map.entries())
      .map(([name, v]) => ({ name, ...v, completion: v.total ? Math.round((v.done / v.total) * 100) : 0 }))
      .sort((a, b) => b.total - a.total);
  }, [tasks]);

  const completion = tasks.length
    ? Math.round((tasks.filter((t) => t.status === "done").length / tasks.length) * 100)
    : 0;

  const radialData = [{ name: "Completion", value: completion, fill: "#1d77f5" }];

  if (tasks.length === 0) {
    return (
      <div className="card flex items-center justify-center py-16 text-sm text-ink-400 dark:text-ink-500">
        No data yet. Create or load tasks to see analytics.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Completion radial */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-ink-900 dark:text-ink-100">Sprint Completion</h2>
          <p className="text-xs text-ink-400 dark:text-ink-500">Overall progress</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart
                innerRadius="65%"
                outerRadius="100%"
                data={radialData}
                startAngle={90}
                endAngle={90 - (completion / 100) * 360}
              >
                <RadialBar background dataKey="value" cornerRadius={10} />
                <Legend
                  iconSize={0}
                  formatter={() => (
                    <span className="text-2xl font-bold text-ink-900">{completion}%</span>
                  )}
                />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Priority bar */}
        <div className="card p-5 lg:col-span-2">
          <h2 className="text-sm font-semibold text-ink-900 dark:text-ink-100">Tasks by Priority</h2>
          <p className="text-xs text-ink-400 dark:text-ink-500">Workload distribution</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byPriority} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eceef2" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#647089" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#647089" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #eceef2", fontSize: 12 }} cursor={{ fill: "#f6f7f9" }} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Status bars */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold text-ink-900 dark:text-ink-100">Tasks by Status</h2>
        <p className="text-xs text-ink-400 dark:text-ink-500">Pipeline distribution</p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={statusProgress} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eceef2" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#647089" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#647089" }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #eceef2", fontSize: 12 }} cursor={{ fill: "#f6f7f9" }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Assignee table */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold text-ink-900 dark:text-ink-100">Team Workload</h2>
        <p className="text-xs text-ink-400 dark:text-ink-500">Tasks assigned and completion rate</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink-200 text-left text-xs text-ink-500 dark:border-ink-700 dark:text-ink-400">
                <th className="pb-2 font-medium">Member</th>
                <th className="pb-2 text-center font-medium">Assigned</th>
                <th className="pb-2 text-center font-medium">Completed</th>
                <th className="pb-2 font-medium">Completion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
              {byAssignee.map((a) => (
                <tr key={a.name}>
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-semibold text-white ${avatarColor(a.name)}`}>
                        {initials(a.name)}
                      </div>
                      <span className="font-medium text-ink-900 dark:text-ink-100">{a.name}</span>
                    </div>
                  </td>
                  <td className="py-3 text-center text-ink-600">{a.total}</td>
                  <td className="py-3 text-center text-ink-600">{a.done}</td>
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-32 overflow-hidden rounded-full bg-ink-100">
                        <div
                          className="h-full rounded-full bg-brand-500 transition-all"
                          style={{ width: `${a.completion}%` }}
                        />
                      </div>
                      <span className="text-xs text-ink-500">{a.completion}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
