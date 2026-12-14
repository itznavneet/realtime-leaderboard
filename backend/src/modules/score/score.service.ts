import { prisma } from "../../config/db.js";
import { redis } from "../../config/redis.js";
import { HTTP_STATUS } from "../../shared/constants/httpStatus.js";
import { AppError } from "../../shared/errors/AppError.js";
import { getIO } from "../../socket.js";
import { CreateScoreInput } from "./score.validation.js";

class ScoreService {
  async createScore(userId: string, data: CreateScoreInput) {
    const { gameId, score } = data;
    const game = await prisma.game.findUnique({
      where: { id: gameId },
    });
    if (!game) {
      throw new AppError(HTTP_STATUS.NOT_FOUND, "Game not found");
    }
    if (!game.isActive) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "Game is not active");
    }
    // Check if the user has already submitted a score for this game
    const newScore = await prisma.score.create({
      data: {
        userId,
        gameId,
        score,
      },
    });

    const leaderboardKey = `leaderboard:game:${gameId}`;

    // Update the leaderboard in Redis
    const previousScore = await redis.zscore(leaderboardKey, userId);
    await redis.zadd(leaderboardKey, "GT", score, userId); // GT = greater than

    const currentScore = await redis.zscore(leaderboardKey, userId);

    const leaderboardChanged =
      previousScore === null || Number(currentScore) > Number(previousScore);

    if (leaderboardChanged) {
      const rank = await redis.zrevrank(leaderboardKey, userId);
      getIO()
        .to(`game:${gameId}`)
        .emit("leaderboard-updated", {
          gameId,
          userId,
          score: Number(currentScore),
          rank: rank !== null ? rank + 1 : null,
        });
    }

    return newScore;
  }


  async getMyScores(userId: string) {
    return prisma.score.findMany({
      where: { userId },
      include: {
        game: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async getGameScores(gameId: string) {
    const game = await prisma.game.findUnique({
      where: { id: gameId },
    });
    if (!game) {
      throw new AppError(HTTP_STATUS.NOT_FOUND, "Game not found");
    }
    return prisma.score.findMany({
      where: { gameId },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }
}

export const scoreService = new ScoreService();
