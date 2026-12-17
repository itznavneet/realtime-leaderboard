import "dotenv/config";
import { createHash } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { Redis } from "ioredis";

const databaseUrl = process.env.BENCHMARK_DATABASE_URL;
const redisUrl = process.env.BENCHMARK_REDIS_URL ?? "redis://localhost:6379/15";

if (!databaseUrl) {
  throw new Error("BENCHMARK_DATABASE_URL is required; refusing to seed DATABASE_URL");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: databaseUrl }),
});
const redis = new Redis(redisUrl);

const PLAYER_COUNT = 10_000;
const SCORES_PER_PLAYER = 3;
const BATCH_SIZE = 500;
const GAME_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const BASE_DATE = new Date("2026-01-01T00:00:00.000Z");
const leaderboardKey = `leaderboard:game:${GAME_ID}`;

function stableId(value: string) {
  const hex = createHash("sha256").update(value).digest("hex").slice(0, 32);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20)}`;
}

function playerId(index: number) {
  return stableId(`real-leader-benchmark-player-${index}`);
}

async function main() {
  const game = {
    id: GAME_ID,
    name: "RealLeader Local Benchmark",
    description: "Synthetic benchmark data only",
    isActive: true,
  };

  await prisma.game.upsert({ where: { id: game.id }, update: game, create: game });
  await redis.del(leaderboardKey);

  for (let start = 0; start < PLAYER_COUNT; start += BATCH_SIZE) {
    const users = [];
    const scores = [];

    for (let offset = start; offset < Math.min(start + BATCH_SIZE, PLAYER_COUNT); offset++) {
      const id = playerId(offset);
      users.push({
        id,
        username: `benchmark_player_${offset}`,
        email: `benchmark_player_${offset}@example.invalid`,
        passwordHash: "benchmark-only-not-a-real-password",
      });

      for (let attempt = 0; attempt < SCORES_PER_PLAYER; attempt++) {
        const score = 1_000 + ((offset * 37 + attempt * 113) % 9_000);
        scores.push({
          id: stableId(`real-leader-benchmark-score-${offset}-${attempt}`),
          userId: id,
          gameId: GAME_ID,
          score,
          createdAt: new Date(BASE_DATE.getTime() + (offset * SCORES_PER_PLAYER + attempt) * 1_000),
        });
      }
    }

    await prisma.user.createMany({ data: users, skipDuplicates: true });
    await prisma.score.createMany({ data: scores, skipDuplicates: true });

    const pipeline = redis.pipeline();
    for (const score of scores) {
      pipeline.zadd(leaderboardKey, "GT", score.score, score.userId);
    }
    await pipeline.exec();
  }

  console.log(JSON.stringify({
    dataset: "synthetic benchmark data",
    players: PLAYER_COUNT,
    scoreSubmissions: PLAYER_COUNT * SCORES_PER_PLAYER,
    gameId: GAME_ID,
    leaderboardKey,
    redisMembers: await redis.zcard(leaderboardKey),
  }, null, 2));
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await redis.quit();
    await prisma.$disconnect();
  });
