import {prisma} from "../../config/db";
import { prisma } from "../../config/db.js";
import { AppError } from "../../shared/errors/AppError.js";
import {HTTP_STATUS} from "../../shared/errors/HttpStatus.js";
import { generateToken } from "../../shared/utils/jwt.js";
import { AuthResponse } from "./auth.types.js";
import { RegisterInput } from "./auth.validation.js";

export class AuthService {

    async register(){}


    async login(){}

    async me(){}
}

export const authService = new AuthService();