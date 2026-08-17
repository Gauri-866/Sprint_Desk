import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Circle,
  Clock,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { useBoard } from "../store/board";
import { STATUS_LABELS, STATUS_ORDER, PRIORITY_LABELS } from "../types";
import { statusColor, priorityColor, initials, avatarColor, relativeTime } from "../lib/ui";

const STATUS_COLORS: Record<string, string> = {
  backlog: "#8492a6",
  in_progress: "#1d77f5",
  review: "#f59e0b",
  done: "#10b981",
};

export function Dashboard() {
  const tasks = useBoard((s) => s.tasks);
  const loading = useBoard((s) => s.loading);
  const loaded = useBoard((s) => s.loaded);
  const seed = useBoard((s) => s.seed);

  const stats = useMemo(() => {
    const done = tasks.filter((t) => t.status === "done").length;
    const inProgress = tasks.filter((t) => t.status === "in_progress").length;
    const overdue = tasks.filter((t) => {
      if (!t.due_date || t.status === "done") return false;
      return new Date(t.due_date).getTime() < Date.now();
    }).length;
    return {
      total: tasks.length,
      done,
      inProgress,
      overdue,
      completion: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
    };
  }, [tasks]);

  const byStatus = useMemo(
    () =>
      STATUS_ORDER.map((s) => ({
        name: STATUS_LABELS[s],
        value: tasks.filter((t) => t.status === s).length,
        color: STATUS_COLORS[s],
      })),
    [tasks],
  );

  const trend = useMemo(() => {
    // build last 7 days completion trend
    const days: { day: string; created: number; done: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString(undefined, { weekday: "short" });
      const dayStart = new Date(d);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(d);
      dayEnd.setHours(23, 59, 59, 999);
      const created = tasks.filter((t) => {
        const c = new Date(t.created_at).getTime();
        return c >= dayStart.getTime() && c <= dayEnd.getTime();
      }).length;
      const done = tasks.filter((t) => {
        const u = new Date(t.updated_at).getTime();
        return t.status === "done" && u >= dayStart.getTime() && u <= dayEnd.getTime();
      }).length;
      days.push({ day: key, created, done });
    }
    return days;
  }, [tasks]);

  const recent = useMemo(
    () =>
      [...tasks]
        .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
        .slice(0, 5),
    [tasks],
  );

  const isEmpty = loaded && tasks.length === 0;

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Tasks"
          value={stats.total}
          icon={<Circle size={18} />}
          tone="ink"
        />
        <StatCard
          label="In Progress"
          value={stats.inProgress}
          icon={<Clock size={18} />}
          tone="brand"
        />
        <StatCard
          label="Completed"
          value={stats.done}
          icon={<CheckCircle2 size={18} />}
          tone="success"
          sub={`${stats.completion}% completion`}
        />
        <StatCard
          label="Overdue"
          value={stats.overdue}
          icon={<AlertTriangle size={18} />}
          tone="danger"
        />
      </div>

      {isEmpty && (
        <div className="card flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
            <Sparkles size={22} />
          </div>
          <div>
            <h3 className="text-base font-semibold text-ink-900 dark:text-ink-100">Welcome to SprintDesk</h3>
            <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
              Your board is empty. Create your first task or seed sample tasks to explore the dashboard.
            </p>
          </div>
          <button className="btn-primary" onClick={() => void seed()}>
            <Sparkles size={16} />
            Load sample tasks
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Trend chart */}
        <div className="card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-ink-900 dark:text-ink-100">Weekly Activity</h2>
              <p className="text-xs text-ink-400 dark:text-ink-500">Tasks created vs completed</p>
            </div>
            <span className="chip bg-brand-50 text-brand-700">
              <TrendingUp size={12} />
              {stats.completion}% done
            </span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="gCreated" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1d77f5" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#1d77f5" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gDone" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#eceef2" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#647089" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#647089" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: "1px solid #eceef2",
                    fontSize: 12,
                  }}
                />
                <Area type="monotone" dataKey="created" stroke="#1d77f5" fill="url(#gCreated)" strokeWidth={2} name="Created" />
                <Area type="monotone" dataKey="done" stroke="#10b981" fill="url(#gDone)" strokeWidth={2} name="Completed" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status pie */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-ink-900 dark:text-ink-100">Status Breakdown</h2>
          <p className="text-xs text-ink-400 dark:text-ink-500">Distribution across the board</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={byStatus}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={2}
                >
                  {byStatus.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Legend
                  iconType="circle"
                  formatter={(v) => <span className="text-xs text-ink-600">{v}</span>}
                />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: "1px solid #eceef2", fontSize: 12 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div className="card p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink-900 dark:text-ink-100">Recent Activity</h2>
          <Link to="/board" className="flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700">
            View board <ArrowRight size={14} />
          </Link>
        </div>
        {loading && tasks.length === 0 ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded-lg bg-ink-50" />
            ))}
          </div>
        ) : recent.length === 0 ? (
          <p className="py-6 text-center text-sm text-ink-400">No activity yet.</p>
        ) : (
          <ul className="divide-y divide-ink-100">
            {recent.map((t) => (
              <li key={t.id} className="flex items-center gap-3 py-3">
                <div className={`flex h-9 w-9 items-center justify-center rounded-full text-[11px] font-semibold text-white ${avatarColor(t.assignee)}`}>
                  {initials(t.assignee)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink-900">{t.title}</p>
                  <p className="text-xs text-ink-400">
                    {t.assignee} · updated {relativeTime(t.updated_at)}
                  </p>
                </div>
                <span className={`chip ${statusColor(t.status)}`}>{STATUS_LABELS[t.status]}</span>
                <span className={`chip ${priorityColor(t.priority)}`}>{PRIORITY_LABELS[t.priority]}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  tone,
  sub,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  tone: "ink" | "brand" | "success" | "danger";
  sub?: string;
}) {
  const tones: Record<string, string> = {
    ink: "bg-ink-100 text-ink-600",
    brand: "bg-brand-100 text-brand-700",
    success: "bg-success-500/15 text-success-600",
    danger: "bg-danger-500/10 text-danger-600",
  };
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-ink-500 dark:text-ink-400">{label}</span>
        <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tones[tone]}`}>
          {icon}
        </span>
      </div>
      <div className="mt-3 text-2xl font-bold text-ink-900 dark:text-ink-100">{value}</div>
      {sub && <div className="mt-1 text-xs text-ink-400">{sub}</div>}
    </div>
  );
}
