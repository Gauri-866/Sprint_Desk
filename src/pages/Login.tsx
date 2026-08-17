import { useState } from "react";
import { KanbanSquare, LogIn, Loader2, AlertTriangle, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../lib/auth";

export function Login() {
  const login = useAuth((s) => s.login);
  const [username, setUsername] = useState("emilys");
  const [password, setPassword] = useState("emilyspass");
  const [remember, setRemember] = useState(true);
  const [showPwd, setShowPwd] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      await login(username.trim(), password, remember);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-ink-50 via-brand-50/40 to-accent-500/5 p-4">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white shadow-lg shadow-brand-600/20">
            <KanbanSquare size={24} />
          </div>
          <div className="text-left">
            <div className="text-xl font-bold text-ink-900">SprintDesk</div>
            <div className="text-xs text-ink-500">Agile Project Dashboard</div>
          </div>
        </div>

        <div className="card p-6">
          <h1 className="text-lg font-semibold text-ink-900">Welcome back</h1>
          <p className="mt-1 text-sm text-ink-500">Sign in to manage your sprint board.</p>

          <form onSubmit={submit} className="mt-5 space-y-4">
            <div>
              <label className="label" htmlFor="username">Username</label>
              <input
                id="username"
                className="input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="username"
                autoFocus
                autoComplete="username"
              />
            </div>
            <div>
              <label className="label" htmlFor="password">Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPwd ? "text" : "password"}
                  className="input pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="password"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((s) => !s)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-ink-400 hover:text-ink-700"
                  aria-label={showPwd ? "Hide password" : "Show password"}
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-ink-600">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 rounded border-ink-300 text-brand-600 focus:ring-brand-300"
              />
              Keep me signed in
            </label>

            {err && (
              <div className="flex items-center gap-2 rounded-lg bg-danger-500/10 px-3 py-2 text-sm text-danger-600">
                <AlertTriangle size={15} />
                {err}
              </div>
            )}

            <button type="submit" className="btn-primary w-full" disabled={busy}>
              {busy ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <LogIn size={16} />
              )}
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <div className="mt-4 rounded-lg bg-ink-50 px-3 py-2.5 text-xs text-ink-500">
            <span className="font-medium text-ink-700">Demo credentials:</span> emilys / emilyspass
          </div>
        </div>
      </div>
    </div>
  );
}
