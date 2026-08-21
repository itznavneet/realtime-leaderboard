"use client";
import { useEffect, useState } from "react";
import { Game, getGames } from "../services/game.service";

interface GameSelectorProps {
  selectedGameId: string | null;
  onSelect: (gameId: string) => void;
}

export default function GameSelector({
  selectedGameId,
  onSelect,
}: GameSelectorProps) {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadGames() {
      try {
        setLoading(true);

        const data = await getGames();

        setGames(data);

        if (data.length > 0 && !selectedGameId) {
          onSelect(data[0].id);
        }
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Failed to load games",
        );
      } finally {
        setLoading(false);
      }
    }

    loadGames();
  }, [onSelect, selectedGameId]);

  if (loading) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
        <p className="text-sm text-zinc-400">Loading games...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-900 bg-red-950/30 p-4">
        <p className="text-sm text-red-400">{error}</p>
      </div>
    );
  }

  if (games.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
        <p className="text-sm text-zinc-400">No games found</p>
      </div>
    );
  }
  return (
    <div>
      <label className="mb-2 block text-sm text-zinc-400">Select Game</label>

      <select
        value={selectedGameId ?? ""}
        onChange={(e) => onSelect(e.target.value)}
        className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-white outline-none focus:border-white"
      >
        {games.map((game) => (
          <option key={game.id} value={game.id}>
            {game.name}
          </option>
        ))}
      </select>
    </div>
  );
}
