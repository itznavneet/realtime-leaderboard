import { NextFunction , Request, Response} from "express";
import { HTTP_STATUS } from "../../shared/constants/httpStatus.js";
import { ApiResponse } from "../../shared/response/ApiResponse.js";
import { scoreService } from "./score.service.js";

class ScoreController{
    async createScore(req: Request, res: Response, next: NextFunction){ 
        try {
            const score= await scoreService.createScore(req.user!.id, req.body);

            return ApiResponse.success(res, HTTP_STATUS.CREATED, "Score created successfully", score);
        } catch (error) {
            next(error);
        }
    }

    async getMyScores(req: Request, res: Response, next: NextFunction){
        try {
            const scores= await scoreService.getMyScores(req.user!.id);

            return ApiResponse.success(res, HTTP_STATUS.OK, "Scores fetched successfully", scores);
        } catch (error) {
            next(error);
        }
    }

    async getGameScores(req: Request, res: Response, next: NextFunction){
        try {
            const gameId= req.params.gameId;
            if(typeof gameId !== "string") throw new Error("Invalid game id");
            const scores= await scoreService.getGameScores(gameId);

            return ApiResponse.success(res, HTTP_STATUS.OK, "Game scores fetched successfully", scores);
        } catch (error) {
            next(error);
        }
    }
}
export const scoreController = new ScoreController();