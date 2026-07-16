import { useState } from "react";
import { Film, ArrowRight } from "lucide-react";
import api, { setAuthToken } from "../api";

/**
 * Login
 * -----------------------------------------------------------------------
 * Full-screen auth gate. Toggles between signup and login, calls the
 * matching backend route, and hands the resulting { token, user } back
 * up to App via onAuth.
 *
 * Props:
 *   - onAuth({ token, user }): fn
 * -----------------------------------------------------------------------
 */
export default function Login({ onAuth }) {
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const path = mode === "login" ? "/api/auth/login" : "/api/auth/signup";
      const { data } = await api.post(path, { email, password });

      setAuthToken(data.token);
      localStorage.setItem("marquee_token", data.token);
      onAuth(data);
    } catch (err) {
      setError(err.response?.data?.error || "something went wrong, try again");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian-deep px-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-2">
          <Film className="h-8 w-8 text-accent-cool" strokeWidth={2.5} />
          <span className="font-display text-2xl font-900 tracking-tight text-cream-light">
            MARQUEE
          </span>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 rounded-xl border border-obsidian-border bg-obsidian-card p-6"
        >
          <h1 className="mb-1 text-center text-lg font-bold text-cream-light">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>

          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-lg border border-obsidian-border bg-obsidian-deep px-3 py-2.5 text-sm text-cream placeholder:text-cream-muted focus:border-accent-cool focus:outline-none"
          />

          <input
            type="password"
            required
            minLength={8}
            placeholder="Password (min 8 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-lg border border-obsidian-border bg-obsidian-deep px-3 py-2.5 text-sm text-cream placeholder:text-cream-muted focus:border-accent-cool focus:outline-none"
          />

          {error && <p className="text-xs font-semibold text-accent-cool">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-accent-cool px-4 py-3 text-sm font-bold uppercase tracking-widest text-cream-light transition-colors hover:bg-accent-cool/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Please wait..." : mode === "login" ? "Log in" : "Sign up"}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              setError("");
              setMode(mode === "login" ? "signup" : "login");
            }}
            className="mt-1 text-center text-xs font-semibold text-cream-muted hover:text-cream"
          >
            {mode === "login"
              ? "New here? Create an account"
              : "Already have an account? Log in"}
          </button>
        </form>
      </div>
    </div>
  );
}
