import { prisma } from "../../config/db.js";
import { HTTP_STATUS } from "../../shared/constants/httpStatus.js";
import { AppError } from "../../shared/errors/AppError.js";
import { TopPlayersReportInput } from "./report.validation.js";

class ReportService {
  async getTopPlayers(data: TopPlayersReportInput) {
    const { gameId, from, to, limit } = data;
    const game = await prisma.game.findUnique({
      where: {
        id: gameId,
      },
    });

    if (!game) {
      throw new AppError(HTTP_STATUS.NOT_FOUND, "Game not found");
    }

    if (!game.isActive) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "Game is not active");
    }

    const startDate = new Date(`${from}T00:00:00.000Z`);

    const endDate = new Date(`${to}T23:59:59.999Z`);

    if (startDate > endDate) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "Invalid date range");
    }

    const scores = await prisma.score.groupBy({
      by: ["userId"],
      where: {
        gameId,
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      _sum: {
        score: true,
      },
      _max: {
        score: true,
      },
      _count: {
        id: true,
      },
      orderBy: {
        _sum: {
          score: "desc",
        },
      },
      take: limit,
    });
    const userIds = scores.map((item) => item.userId);
    const users = await prisma.user.findMany({
      where: {
        id: {
          in: userIds,
        },
      },
      select: {
        id: true,
        username: true,
        avatar: true,
      },
    });

    const userMap = new Map(users.map((user) => [user.id, user]));

    return scores.map((item, index) => ({
      rank: index + 1,
      user: userMap.get(item.userId),
      totalScore: item._sum.score ?? 0,
      bestScore: item._max.score ?? 0,
      submissions: item._count.id,
    }));
  }
}

export const reportService = new ReportService();
