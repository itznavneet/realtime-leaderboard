import { NextFunction, Request, Response } from "express";
import { gameService } from "./game.service.js";
import { ApiResponse } from "../../shared/response/ApiResponse.js";
import { HTTP_STATUS } from "../../shared/constants/httpStatus.js";

class GameController {
  async createGame(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const game = await gameService.createGame(req.body);

      return ApiResponse.success(
        res,
        HTTP_STATUS.CREATED,
        "Game created successfully",
        game
      );
    } catch (error) {
      next(error);
    }
  }

  async getGames(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const games = await gameService.getGames();

      return ApiResponse.success(
        res,
        HTTP_STATUS.OK,
        "Games fetched successfully",
        games
      );
    } catch (error) {
      next(error);
    }
  }
}

export const gameController = new GameController();