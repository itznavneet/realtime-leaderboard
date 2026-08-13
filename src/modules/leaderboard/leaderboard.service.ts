import { prisma } from "../../config/db.js";
import { redis } from "../../config/redis.js";
import { HTTP_STATUS } from "../../shared/constants/httpStatus.js";
import { AppError } from "../../shared/errors/AppError.js";

class LeaderboardService {
  private getKey(gameId: string) {
    return `leaderboard:game:${gameId}`;
  }

  async getTopScores(gameId: string, limit = 10) {
    const key = this.getKey(gameId);

    const results = await redis.zrevrange(key, 0, limit - 1, "WITHSCORES");
    const players = [];
    for (let i = 0; i < results.length; i += 2) {
      const userid = results[i];
      const score = Number(results[i + 1]);
      players.push({
        userId: userid,
        score: score,
      });
    }

    if (players.length === 0) {
      return [];
    }

    const users = await prisma.user.findMany({
      where: {
        id: { in: players.map((p) => p.userId) },
      },
      select: {
        id: true,
        username: true,
        avatar: true,
      },
    });
    const userMap = new Map(users.map((user) => [user.id, user]));

    return players.map((player, index) => ({
      rank: index + 1,
      user: userMap.get(player.userId),
      score: player.score,
    }));
  }

  // getMyRanking
  async getMyRanking(userId: string, gameId: string) {
    const key = this.getKey(gameId);
    const rank = await redis.zrevrank(key, userId);
    if (rank === null) {
      return null;
    }
    const score = await redis.zscore(key, userId);
    return { rank: rank + 1, score: Number(score) };
  }

  async rebuildLeaderboard(gameId: string) {
    const game = await prisma.game.findUnique({
      where: { id: gameId },
    });
    if (!game) {
      throw new AppError(HTTP_STATUS.NOT_FOUND, "Game not found");
    }
    if (!game.isActive) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "Game is not active");
    }

    // Get the best scores
    const bestScores = await prisma.score.groupBy({
      by: ["userId"],
      where: { gameId },
      _max: { score: true },
    });
    
    const key = this.getKey(gameId);
    await redis.del(key);

    if (bestScores.length == 0) {
      return {
        gameId,
        playersRebuilt: 0,
      };
    }

    const redisData: (string | number)[] = [];
    for (const player of bestScores) {
      redisData.push(player._max.score!, player.userId);
    }

    await redis.zadd(key, ...redisData);

    return {
      gameId,
      playersRebuilt: bestScores.length,
    };
  }
}

export const leaderboardService = new LeaderboardService();
