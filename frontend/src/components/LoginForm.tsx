"use client";
import { FormEvent, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { register } from "../services/auth.service";

export default function LoginForm() {
  const { login, register } = useAuth();
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");
      if (isRegistering) {
        await register(username, email, password);
      } else {
        await login(email, password);
      }
    } catch (error: any) {
      setError(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function toggleMode() {
    setIsRegistering((value) => !value);

    setError("");
  }
  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-8"
    >
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">RealLeader</h1>

        <p className="mt-2 text-zinc-400">
          {isRegistering ? "Create your account" : "Real-time game leaderboard"}
        </p>
      </div>

      <div className="space-y-5">
        {isRegistering && (
          <div>
            <label className="mb-2 block text-sm text-zinc-300">Username</label>

            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username"
              required
              minLength={3}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-white"
            />
          </div>
        )}

        <div>
          <label className="mb-2 block text-sm text-zinc-300">Email</label>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-white"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-zinc-300">Password</label>

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            minLength={8}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-white"
          />
        </div>

        {error && (
          <div className="rounded-lg border border-red-900 bg-red-950/30 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-white py-3 font-semibold text-black transition hover:bg-zinc-200 disabled:opacity-50"
        >
          {loading
            ? isRegistering
              ? "Creating account..."
              : "Signing in..."
            : isRegistering
              ? "Create account"
              : "Sign in"}
        </button>

        <button
          type="button"
          onClick={toggleMode}
          className="w-full text-sm text-zinc-400 hover:text-white"
        >
          {isRegistering
            ? "Already have an account? Sign in"
            : "Don't have an account? Create one"}
        </button>
      </div>
    </form>
  );
}
