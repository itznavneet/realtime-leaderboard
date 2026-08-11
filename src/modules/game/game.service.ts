import { prisma } from "../../config/db.js";
import { HTTP_STATUS } from "../../shared/constants/httpStatus.js";
import { AppError } from "../../shared/errors/AppError.js";
import { GameInput } from "./game.validation.js";


class GameService{
    async createGame(data: GameInput){
        const existingGame = await prisma.game.findUnique({
            where: {
                name: data.name,
            },
        });

        if (existingGame) {
            throw new AppError(HTTP_STATUS.CONFLICT, "Game already exists");
        }

        return prisma.game.create({
            data}
        );
    }

    async getGames() {
        return prisma.game.findMany({
            orderBy: {
                createdAt: "desc",
            },
        });
    }
}

export const gameService = new GameService();