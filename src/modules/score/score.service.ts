import { prisma } from "../../config/db.js";
import { redis } from "../../config/redis.js";
import { HTTP_STATUS } from "../../shared/constants/httpStatus.js";
import { AppError } from "../../shared/errors/AppError.js";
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
    const newScore = await prisma.score.create({
      data: {
        userId,
        gameId,
        score,
      },
    });

    const leaderboardKey = `leaderboard:game:${gameId}`;
    await redis.zadd(leaderboardKey,"GT", score, userId);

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
