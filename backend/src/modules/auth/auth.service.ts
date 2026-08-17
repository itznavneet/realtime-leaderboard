import { prisma } from "../../config/db.js";
import { AppError } from "../../shared/errors/AppError.js";
import { HTTP_STATUS } from "../../shared/constants/httpStatus.js";
import { generateToken } from "../../shared/utils/jwt.js";
import { comparePassword, hashPassword } from "../../shared/utils/password.js";
import { AuthResponse } from "./auth.types.js";
import { LoginInput, RegisterInput } from "./auth.validation.js";

export class AuthService {
  async register(data: RegisterInput): Promise<AuthResponse> {
    const { username, email, password } = data;

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });

    if (existingUser) {
      throw new AppError(HTTP_STATUS.CONFLICT, "User already exists");
    }
    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        username,
        email,
        passwordHash,
      },
    });

    const token = generateToken(user.id);
    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        role: user.role,
      },
      token,
    };
  }

  async login(data: LoginInput): Promise<AuthResponse> {
    const { email, password } = data;

    const user = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (!user) {
      throw new AppError(HTTP_STATUS.UNAUTHORIZED, "User not found");
    }

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      throw new AppError(HTTP_STATUS.UNAUTHORIZED, "Invalid credentials");
    }

    const token = generateToken(user.id);
    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        role: user.role,
      },
      token,
    };
  }

  async me(userId: string) {
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
        username: true,
        email: true,
        avatar: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    if (!user) {
      throw new AppError(HTTP_STATUS.NOT_FOUND, "User not found");
    }
    return user;
  }
}

export const authService = new AuthService();
