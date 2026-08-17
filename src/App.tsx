import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Dashboard } from "./pages/Dashboard";
import { Board } from "./pages/Board";
import { Analytics } from "./pages/Analytics";
import { Notifications } from "./pages/Notifications";
import { Login } from "./pages/Login";
import { useBoard } from "./store/board";
import { useNotifications } from "./store/notifications";
import { useAuth } from "./lib/auth";

function ProtectedRoutes() {
  const load = useBoard((s) => s.load);
  const loaded = useBoard((s) => s.loaded);
  const loadNotifs = useNotifications((s) => s.load);

  useEffect(() => {
    if (!loaded) void load();
  }, [load, loaded]);

  useEffect(() => {
    loadNotifs();
    const interval = setInterval(loadNotifs, 30000);
    return () => clearInterval(interval);
  }, [loadNotifs]);

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/board" element={<Board />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  const user = useAuth((s) => s.user);
  const checking = useAuth((s) => s.checking);
  const restore = useAuth((s) => s.restore);

  useEffect(() => {
    void restore();
  }, [restore]);

  useEffect(() => {
    if (!user) return;
    const interval = setInterval(() => {
      void restore();
    }, 25 * 60 * 1000);
    return () => clearInterval(interval);
  }, [user, restore]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink-50">
        <div className="flex items-center gap-2 text-sm text-ink-400">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-ink-200 border-t-brand-500" />
          Loading SprintDesk…
        </div>
      </div>
    );
  }

  if (!user) return <Login />;

  return (
    <Routes>
      <Route path="/login" element={<Navigate to="/" replace />} />
      <Route path="/*" element={<ProtectedRoutes />} />
    </Routes>
  );
}
