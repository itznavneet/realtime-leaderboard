"use client";

import { useState } from "react";
import GameSelector from "./GameSelector";
import Leaderboard from "./Leaderboard";
import ScoreForm from "./ScoreForm";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [gameId, setGameId] = useState<string | null>(null);

  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      <header className="border-b border-zinc-800">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-xl font-bold">RealLeader</h1>

            <p className="text-xs text-zinc-500">Real-time leaderboard</p>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-zinc-400">{user?.username}</span>

            <button
              onClick={logout}
              className="rounded-lg border border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-900"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">Leaderboard</h2>

          <p className="mt-2 text-zinc-400">
            Compete with other players in real time.
          </p>
        </div>

        <div className="mb-6">
          <GameSelector selectedGameId={gameId} onSelect={setGameId} />
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
          <ScoreForm gameId={gameId}/>

          <Leaderboard gameId={gameId} />
        </div>
      </div>
    </main>
  );
}
