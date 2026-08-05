import {Request, Response, NextFunction} from "express";

class AuthController {
    async register(req: Request, res: Response, next: NextFunction) {
        try {
            // Registration logic here
        } catch (error) {
            next(error);
        }
    }

    async login(req: Request, res: Response, next: NextFunction) {
        try {
            // Login logic here
        } catch (error) {
            next(error);
        }
    }

    async me(req: Request, res: Response, next: NextFunction) {
        try {
            // Get current user logic here
        } catch (error) {
            next(error);
        }
    }
}

export const authController = new AuthController();