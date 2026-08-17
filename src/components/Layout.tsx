import { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  KanbanSquare,
  BarChart3,
  Bell,
  Search,
  Plus,
  Menu,
  X,
  Moon,
  Sun,
  LogOut,
} from "lucide-react";
import { TaskModal } from "./TaskModal";
import { useBoard } from "../store/board";
import { useTheme } from "../store/theme";
import { useAuth } from "../lib/auth";
import { useUnreadCount } from "../store/notifications";
import type { TaskInput } from "../types";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/board", label: "Board", icon: KanbanSquare },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/notifications", label: "Notifications", icon: Bell, badge: true },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const addTask = useBoard((s) => s.addTask);
  const { theme, toggle } = useTheme();
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const unread = useUnreadCount();

  const pageTitle = NAV.find((n) => n.to === location.pathname)?.label ?? "SprintDesk";

  const initials = user
    ? `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase()
    : "JD";

  const onLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex h-full min-h-screen bg-ink-50 dark:bg-ink-950">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-ink-200 bg-white transition-transform duration-200 md:static md:translate-x-0 dark:border-ink-800 dark:bg-ink-900 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center gap-2 border-b border-ink-200 px-5 dark:border-ink-800">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
            <KanbanSquare size={20} />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-bold text-ink-900 dark:text-ink-100">SprintDesk</div>
            <div className="text-[11px] text-ink-400">Agile Project Dashboard</div>
          </div>
          <button
            className="ml-auto text-ink-400 md:hidden"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>
        <nav className="flex flex-col gap-1 p-3">
          {NAV.map(({ to, label, icon: Icon, badge }) => {
            const showBadge = badge && unread > 0;
            return (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-brand-50 text-brand-700 dark:bg-brand-600/15 dark:text-brand-300"
                      : "text-ink-600 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-800"
                  }`
                }
              >
                <Icon size={18} />
                <span className="flex-1">{label}</span>
                {showBadge && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-danger-500 px-1.5 text-[10px] font-bold text-white">
                    {unread > 99 ? "99+" : unread}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
        <div className="mt-auto p-4">
          <div className="rounded-lg bg-ink-50 p-3 text-xs text-ink-500 dark:bg-ink-800 dark:text-ink-400">
            <div className="font-semibold text-ink-700 dark:text-ink-200">Sprint 14 · Active</div>
            <div className="mt-1">8 of 12 days remaining</div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink-200 dark:bg-ink-700">
              <div className="h-full w-1/3 rounded-full bg-brand-500" />
            </div>
          </div>
        </div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-ink-950/30 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-ink-200 bg-white/90 px-4 backdrop-blur md:px-6 dark:border-ink-800 dark:bg-ink-900/90">
          <button
            className="text-ink-500 md:hidden dark:text-ink-400"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          <h1 className="text-lg font-semibold text-ink-900 dark:text-ink-100">{pageTitle}</h1>
          <div className="relative ml-auto hidden sm:block">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              placeholder="Search tasks…"
              className="w-56 rounded-lg border border-ink-200 bg-ink-50 py-2 pl-9 pr-3 text-sm text-ink-900 focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-200 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-100"
            />
          </div>
          <button
            className="btn-ghost ml-auto sm:ml-0"
            onClick={toggle}
            aria-label="Toggle dark mode"
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            className="btn-primary"
            onClick={() => setShowCreate(true)}
          >
            <Plus size={16} />
            <span className="hidden sm:inline">New Task</span>
          </button>
          <div className="group relative flex items-center">
            <button className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-brand-600 text-sm font-semibold text-white">
              {user?.image ? (
                <img src={user.image} alt={user.username} className="h-full w-full object-cover" />
              ) : (
                initials
              )}
            </button>
            <div className="invisible absolute right-0 top-11 z-30 w-48 rounded-lg border border-ink-200 bg-white p-1 shadow-pop opacity-0 transition group-hover:visible group-hover:opacity-100 dark:border-ink-700 dark:bg-ink-800">
              <div className="px-3 py-2">
                <div className="text-sm font-medium text-ink-900 dark:text-ink-100">
                  {user?.firstName} {user?.lastName}
                </div>
                <div className="text-xs text-ink-400">@{user?.username}</div>
              </div>
              <button
                onClick={onLogout}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-danger-600 hover:bg-danger-500/10"
              >
                <LogOut size={15} />
                Sign out
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>

      {showCreate && (
        <TaskModal
          onClose={() => setShowCreate(false)}
          onSubmit={async (input: TaskInput) => {
            await addTask(input);
            setShowCreate(false);
          }}
        />
      )}
    </div>
  );
}
