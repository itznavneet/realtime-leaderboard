import "dotenv/config";
import { performance } from "node:perf_hooks";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { Redis } from "ioredis";

const databaseUrl = process.env.BENCHMARK_DATABASE_URL;
const redisUrl = process.env.BENCHMARK_REDIS_URL ?? "redis://localhost:6379/15";
const gameId = process.env.BENCHMARK_GAME_ID ?? "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const userId = process.env.BENCHMARK_USER_ID ?? "";
const runs = Number(process.env.BENCHMARK_RUNS ?? 100);
const key = `leaderboard:game:${gameId}`;

if (!databaseUrl) throw new Error("BENCHMARK_DATABASE_URL is required");

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });
const redis = new Redis(redisUrl);

type Timed = () => Promise<unknown>;

async function postgresTop10() {
  return prisma.$queryRaw`
    WITH best AS (
      SELECT "userId", MAX(score) AS score
      FROM "Score"
      WHERE "gameId" = ${gameId}
      GROUP BY "userId"
    )
    SELECT "userId", score
    FROM best
    ORDER BY score DESC, "userId" ASC
    LIMIT 10
  `;
}

async function postgresRank() {
  const target = userId || (await prisma.$queryRaw<Array<{ userId: string }>>`
    SELECT "userId" FROM "Score" WHERE "gameId" = ${gameId} LIMIT 1
  `)[0]?.userId;
  if (!target) throw new Error("No benchmark user found");
  return prisma.$queryRaw`
    WITH best AS (
      SELECT "userId", MAX(score) AS score
      FROM "Score" WHERE "gameId" = ${gameId} GROUP BY "userId"
    ), target AS (SELECT score FROM best WHERE "userId" = ${target})
    SELECT 1 + COUNT(*) AS rank
    FROM best, target
    WHERE best.score > target.score
       OR (best.score = target.score AND best."userId" < ${target})
  `;
}

async function redisTop10() {
  return redis.zrevrange(key, 0, 9, "WITHSCORES");
}

async function redisRank() {
  const target = userId || (await redis.zrange(key, "0", "0"))[0];
  if (!target) throw new Error("No benchmark Redis member found");
  return redis.zrevrank(key, target);
}

function percentile(values: number[], p: number) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * p) - 1)];
}

async function measure(fn: Timed) {
  for (let i = 0; i < 20; i++) await fn();
  const values = [];
  for (let i = 0; i < runs; i++) {
    const start = performance.now();
    await fn();
    values.push(performance.now() - start);
  }
  return { averageMs: values.reduce((a, b) => a + b, 0) / values.length, p50Ms: percentile(values, 0.5), p95Ms: percentile(values, 0.95) };
}

async function main() {
  const results = {
    dataset: "synthetic benchmark data",
    runs,
    warmupRuns: 20,
    top10: { postgres: await measure(postgresTop10), redis: await measure(redisTop10) },
    individualRank: { postgres: await measure(postgresRank), redis: await measure(redisRank) },
  };
  const reduction = (pg: number, cache: number) => ((pg - cache) / pg) * 100;
  console.log(JSON.stringify({
    ...results,
    latencyReduction: {
      top10AveragePercent: reduction(results.top10.postgres.averageMs, results.top10.redis.averageMs),
      individualRankAveragePercent: reduction(results.individualRank.postgres.averageMs, results.individualRank.redis.averageMs),
    },
    note: "Redis measurements are ranking retrieval only; complete API latency also includes authentication and PostgreSQL user metadata lookup.",
  }, null, 2));
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(async () => { await redis.quit(); await prisma.$disconnect(); });
