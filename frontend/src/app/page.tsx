"use client";

import LoginForm from "../components/LoginForm";
import Dashboard from "../components/Dashboard";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const {
    user,
    loading,
  } = useAuth();

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-zinc-950 text-white">
        Loading...
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-zinc-950 px-4">
        <LoginForm />
      </main>
    );
  }

  return <Dashboard />;
}