import { prisma } from "../../config/db.js";
import { AppError } from "../../shared/errors/AppError.js";
import { HTTP_STATUS } from "../../shared/constants/httpStatus.js";
import { generateToken } from "../../shared/utils/jwt.js";
import {
  comparePassword,
  hashPassword,
} from "../../shared/utils/password.js";

import {
  LoginInput,
  RegisterInput,
} from "./auth.validation.js";

import { AuthResponse } from "./auth.types.js";
import { authService } from "./auth.service.js";
import { ApiResponse } from "../../shared/response/ApiResponse.js";
import { NextFunction } from "express";

class AuthController {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.register(req.body);

      return ApiResponse.success(
        res,
        HTTP_STATUS.CREATED,
        "User registered successfully",
        result
      );
    } catch (error) {
      next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.login(req.body);

      return ApiResponse.success(
        res,
        HTTP_STATUS.OK,
        "Login successful",
        result
      );
    } catch (error) {
      next(error);
    }
  }

  async me(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.me(req.user!.id);
      return ApiResponse.success(
        res,
        HTTP_STATUS.OK,
        "Current user",
        result
      );
    } catch (error) {
      next(error);
    }
  }
}

export const authController = new AuthController();