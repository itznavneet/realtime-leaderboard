import { performance } from "node:perf_hooks";

const baseUrl = process.env.LOAD_TEST_URL ?? "http://localhost:5000";
const token = process.env.LOAD_TEST_TOKEN;
const gameId = process.env.LOAD_TEST_GAME_ID;
const durationMs = Number(process.env.LOAD_TEST_DURATION_MS ?? 10_000);
const concurrency = Number(process.env.LOAD_TEST_CONCURRENCY ?? 50);
const mode = process.env.LOAD_TEST_MODE ?? "read";

if (!token || !gameId) throw new Error("LOAD_TEST_TOKEN and LOAD_TEST_GAME_ID are required");
const headers = { authorization: `Bearer ${token}`, "content-type": "application/json" };
const endpoint = mode === "write" ? "/api/v1/scores" : `/api/v1/leaderboard/game/${gameId}`;
const measurements = [];
let total = 0;
let errors = 0;
let stop = false;

async function worker() {
  while (!stop) {
    const started = performance.now();
    try {
      const response = await fetch(`${baseUrl}${endpoint}`, {
        method: mode === "write" ? "POST" : "GET",
        headers,
        body: mode === "write" ? JSON.stringify({ gameId, score: 10_000 + total }) : undefined,
      });
      measurements.push(performance.now() - started);
      total++;
      if (!response.ok) errors++;
    } catch {
      total++;
      errors++;
    }
  }
}

const started = performance.now();
const workers = Array.from({ length: concurrency }, worker);
await new Promise((resolve) => setTimeout(resolve, durationMs));
stop = true;
await Promise.all(workers);

const sorted = measurements.sort((a, b) => a - b);
const percentile = (p) => sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * p) - 1)] ?? 0;
const elapsed = performance.now() - started;
console.log(JSON.stringify({
  mode, endpoint, concurrency, durationMs: elapsed, totalRequests: total,
  requestsPerSecond: total / (elapsed / 1000), errorRatePercent: total ? errors / total * 100 : 0,
  averageLatencyMs: measurements.reduce((a, b) => a + b, 0) / (measurements.length || 1),
  p95LatencyMs: percentile(0.95), errors,
}, null, 2));
