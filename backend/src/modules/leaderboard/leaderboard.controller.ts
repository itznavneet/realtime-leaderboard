import { NextFunction, Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/httpStatus.js";
import { ApiResponse } from "../../shared/response/ApiResponse.js";
import { leaderboardService } from "./leaderboard.service.js";

class LeaderboardController {
  async getTopPlayers(req: Request, res: Response, next: NextFunction) {
    try {
      const gameId = req.params.gameId;

      const limit = req.query.limit ? Number(req.query.limit) : 10;
      if (typeof gameId !== "string") {
        throw new Error("Invalid game ID");
      }
      const leaderboard = await leaderboardService.getTopScores(gameId, limit);

      return ApiResponse.success(
        res,
        HTTP_STATUS.OK,
        "Leaderboard fetched successfully",
        leaderboard,
      );
    } catch (error) {
      next(error);
    }
  }

  async getMyRanking(req: Request, res: Response, next: NextFunction) {
    try {
      const gameId = req.params.gameId;
      const userId = req.user?.id;
      if (typeof gameId !== "string") {
        throw new Error("Invalid game ID");
      }
      const ranking = await leaderboardService.getMyRanking(userId!, gameId);

      if (!ranking) {
        return ApiResponse.success(
          res,
          HTTP_STATUS.OK,
          "You are not ranked yet",
          null,
        );
      }

      return ApiResponse.success(
        res,
        HTTP_STATUS.OK,
        "Ranking fetched successfully",
        ranking,
      );
    } catch (error) {
      next(error);
    }
  }

  async rebuildLeaderboard(req: Request, res: Response, next: NextFunction) {
    try {
      const gameId = req.params.gameId;
      if (typeof gameId !== "string") {
        throw new Error("Invalid game ID");
      }
      const result = await leaderboardService.rebuildLeaderboard(gameId);
      return ApiResponse.success(
        res,
        HTTP_STATUS.OK,
        "Leaderboard rebuilt successfully",
        result,
      );
    } catch (error) {
      next(error);
    }
  }
}

export const leaderboardController = new LeaderboardController();
