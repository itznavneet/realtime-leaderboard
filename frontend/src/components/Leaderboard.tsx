"use client";

import { useEffect, useState } from "react";
import {
  getLeaderboard,
  getMyRank,
  LeaderboardPlayer,
} from "../services/leaderboard.service";
import { socket } from "../lib/socket";

interface LeaderboardProps {
  gameId: string | null;
}

interface LeaderboardUpdate {
  gameId: string;
  userId: string;
  score: number;
  rank: number;
}

export default function Leaderboard({ gameId }: LeaderboardProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [players, setPlayers] = useState<LeaderboardPlayer[]>([]);
  const [myRank, setMyRank] = useState<{
    rank: number | null;
    score: number | null;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  async function loadLeaderboard() {
    if (!gameId) return;
    try {
      setLoading(true);
      const [leaderboard, rank] = await Promise.all([
        getLeaderboard(gameId),
        getMyRank(gameId),
      ]);
      setPlayers(leaderboard);
      if (rank) {
        setMyRank({ rank: rank.rank, score: rank.score });
      } else {
        setMyRank(null);
      }
    } catch (error) {
      console.error("Failed to load leaderboard:", error);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    loadLeaderboard();
  }, [gameId]);

  useEffect(() => {
    if (!gameId) return;
    socket.connect();
    socket.emit("join-game", gameId);

    const handleConnect = () => {
      setIsConnected(true);
      console.log("Socket connected:", socket.id);
    };
    const handleDisconnect = () => {
      setIsConnected(false);
      console.log("Socket disconnected:", socket.id);
    };

    const handleLeaderboardUpdate = (data: LeaderboardUpdate) => {
      console.log("Leaderboard updated:", data);

      if (data.gameId === gameId) {
        loadLeaderboard();
      }
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);

    socket.on("leaderboard-updated", handleLeaderboardUpdate);
    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("leaderboard-updated", handleLeaderboardUpdate);
      socket.emit("leave-game", gameId);
      socket.disconnect();
    };
  }, [gameId]);

  if (!gameId) {
    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
        <p className="text-zinc-400">Select a game to view leaderboard.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
        <p className="text-sm text-zinc-400">Your ranking</p>

        {myRank ? (
          <div className="mt-3 flex items-end gap-4">
            <span className="text-4xl font-bold">
              {myRank.rank !== null ? `#${myRank.rank}` : "—"}
            </span>

            <span className="pb-1 text-zinc-400">
              {myRank.score !== null
                ? `${myRank.score} points`
                : "No score yet"}
            </span>
          </div>
        ) : (
          <div className="mt-3">
            <p className="text-lg font-semibold">No score yet</p>

            <p className="mt-1 text-sm text-zinc-500">
              Submit your first score to enter the leaderboard.
            </p>
          </div>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
        <div className="border-b border-zinc-800 px-6 py-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">Top Players</h2>

              <p className="mt-1 text-sm text-zinc-400">Live leaderboard</p>
            </div>

            <div
              className={`flex items-center gap-2 text-sm ${
                isConnected ? "text-green-400" : "text-red-400"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isConnected ? "bg-green-400" : "bg-red-400"
                }`}
              />

              {isConnected ? "Connected" : "Disconnected"}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="p-6 text-zinc-400">Loading leaderboard...</div>
        ) : players.length === 0 ? (
          <div className="p-6 text-zinc-400">No scores yet.</div>
        ) : (
          <div>
            {players.map((player) => (
              <div
                key={player.user.id}
                className="flex items-center justify-between border-b border-zinc-800 px-6 py-4 last:border-b-0"
              >
                <div className="flex items-center gap-4">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                      player.rank === 1
                        ? "bg-yellow-500/20 text-yellow-400"
                        : player.rank === 2
                          ? "bg-zinc-400/20 text-zinc-300"
                          : player.rank === 3
                            ? "bg-orange-500/20 text-orange-400"
                            : "text-zinc-500"
                    }`}
                  >
                    {player.rank}
                  </span>

                  <p className="font-medium">{player.user.username}</p>
                </div>

                <p className="font-semibold">{player.score}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
