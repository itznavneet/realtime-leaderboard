import {
  NextFunction,
  Request,
  Response,
} from "express";
import { HTTP_STATUS } from "../../shared/constants/httpStatus.js";
import { ApiResponse } from "../../shared/response/ApiResponse.js";
import { reportService } from "./report.service.js";
import { topPlayerReportSchema } from "./report.validation.js";

class ReportController{
    async getTopPlayers(req:Request, res:Response, next:NextFunction){
        try {
            const { query } =
        topPlayerReportSchema.parse({
          query: req.query,
        });
            const report= await reportService.getTopPlayers(query)

            return ApiResponse.success(
                res, 
                HTTP_STATUS.OK,
                "Top players report generated successfully",
                report
            )
    
        } catch (error) {
            next(error);
        }
    }
}

export const reportController= new ReportController();