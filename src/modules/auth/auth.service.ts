import {prisma} from "../../config/db";
import { prisma } from "../../config/db.js";
import { AppError } from "../../shared/errors/AppError.js";
import {HTTP_STATUS} from "../../shared/errors/HttpStatus.js";
import { generateToken } from "../../shared/utils/jwt.js";
import { AuthResponse } from "./auth.types.js";
import { RegisterInput } from "./auth.validation.js";

export class AuthService {

    async register(data: RegisterInput): Promise<AuthResponse>{
        const {username, email, password} = data;
        const existingUsername = await prisma.user.findUnique({
            where: {
                username
            }
        });
        if(existingUsername) throw new AppError(HTTP_STATUS.CONFLICT, "Username already exists");
    }

    const existingEmail = await prisma.user.findUnique({
        where: {
            email
        }
    });
    if(existingEmail) throw new AppError(HTTP_STATUS.CONFLICT, "Email already exists");
}

const hashedPassword= await hashPassword(password);
const user= await prisma.user.create({
    data: {
        username,
        email,
        password: hashedPassword
    }
});

const token= generateToken(user.id);

return {
    user: {
        id: user.id,
        username: user.username,
        email: user.email,
        avatar: user.avatar
    },
    token
};
}

    async login(){}

    async me(){}
}

export const authService = new AuthService();