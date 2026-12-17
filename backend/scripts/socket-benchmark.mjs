import { io } from "socket.io-client";
import { performance } from "node:perf_hooks";

const baseUrl = process.env.SOCKET_TEST_URL ?? "http://localhost:5000";
const token = process.env.SOCKET_TEST_TOKEN;
const gameId = process.env.SOCKET_TEST_GAME_ID;
const clientCount = Number(process.env.SOCKET_TEST_CLIENTS ?? 100);
const updates = Number(process.env.SOCKET_TEST_UPDATES ?? 10);
const timeoutMs = Number(process.env.SOCKET_TEST_TIMEOUT_MS ?? 5_000);

if (!token || !gameId) throw new Error("SOCKET_TEST_TOKEN and SOCKET_TEST_GAME_ID are required");

const sockets = [];
const eventTimes = new Map();
const eventCounts = new Map();

function wait(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }

async function connectClient() {
  return new Promise((resolve, reject) => {
    const socket = io(baseUrl, { transports: ["websocket"] });
    socket.once("connect", () => {
      socket.emit("join-game", gameId);
      resolve(socket);
    });
    socket.once("connect_error", reject);
  });
}

async function main() {
  for (let i = 0; i < clientCount; i++) {
    const socket = await connectClient();
    socket.on("leaderboard-updated", (payload) => {
      const key = String(payload.score);
      eventCounts.set(key, (eventCounts.get(key) ?? 0) + 1);
      if (!eventTimes.has(key)) eventTimes.set(key, performance.now());
    });
    sockets.push(socket);
  }

  await wait(500);
  const latencies = [];
  for (let update = 0; update < updates; update++) {
    const score = 20_000 + update;
    const sentAt = performance.now();
    const response = await fetch(`${baseUrl}/api/v1/scores`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify({ gameId, score }),
    });
    if (!response.ok) throw new Error(`Score update failed with HTTP ${response.status}`);

    const deadline = performance.now() + timeoutMs;
    while (!eventTimes.has(String(score)) && performance.now() < deadline) await wait(5);
    const receivedAt = eventTimes.get(String(score));
    if (receivedAt !== undefined) latencies.push(receivedAt - sentAt);
  }

  const sorted = [...latencies].sort((a, b) => a - b);
  const percentile = (p) => sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * p) - 1)] ?? null;
  const missingEvents = updates - latencies.length;
  const duplicateEvents = [...eventCounts.values()].reduce((sum, count) => sum + Math.max(0, count - clientCount), 0);
  console.log(JSON.stringify({
    clients: clientCount, updates, connectedClients: sockets.filter((socket) => socket.connected).length,
    propagationDefinition: "time from successful score POST start until the first connected client receives the matching leaderboard-updated event",
    averageLatencyMs: latencies.length ? latencies.reduce((a, b) => a + b, 0) / latencies.length : null,
    p50LatencyMs: percentile(0.5), p95LatencyMs: percentile(0.95),
    missingEvents, duplicateEvents,
    sub100ms: latencies.length === updates && percentile(0.95) < 100,
  }, null, 2));
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => { for (const socket of sockets) socket.disconnect(); });
