"use client";
import axios from "axios";
import { FormEvent, useState } from "react";
import { submitScore } from "../services/score.service";

interface ScoreFormProps {
  gameId: string | null;
}

export default function ScoreForm({
  gameId,
}: ScoreFormProps) {
  const [score, setScore] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");


  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (!gameId){
      setError("Please select a game first.");
      return;
    }
    const numericScore= Number(score);
    if(numericScore <0){
      setError("Score cannot be negative.");
      return;
    }
    try {
      setLoading(true);
      setError("");
      setMessage("");
      const result = await submitScore(gameId, numericScore);

      setScore("");
     setMessage(
  `Score submitted successfully: ${result.score} points`
);

      
    } catch (error) {
      if(axios.isAxiosError(error)){
        setError(error.response?.data?.message || "Failed to submit score.");
      }
      else{
        setError("Failed to submit score.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
      <h2 className="text-lg font-semibold">
        Submit Score
      </h2>

      <p className="mt-1 text-sm text-zinc-500">
        Enter your latest game score.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-5"
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="number"
            min="0"
            value={score}
            onChange={(e) =>
              setScore(e.target.value)
            }
            placeholder="Enter score"
            required
            className="min-w-0 flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none transition focus:border-white"
          />

          <button
            type="submit"
            disabled={loading || !gameId}
            className="rounded-lg bg-white px-6 py-3 font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? "Submitting..."
              : "Submit"}
          </button>
        </div>
      </form>

      {message && (
        <p className="mt-4 text-sm text-green-400">
          {message}
        </p>
      )}

      {error && (
        <p className="mt-4 text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
