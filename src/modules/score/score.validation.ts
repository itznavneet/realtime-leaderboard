import {z} from 'zod';

export const scoreSchema = z.object({
    body: z.object({
        gameId: z.string().uuid("Invalid game ID"),

        score: z.number().int().min(0, "Score must be a non-negative integer"),
    }),
});


export const gameScoreHistorySchema = z.object({
    params: z.object({
        gameId: z.string().uuid("Invalid game ID"),
    }),
});

export type CreateScoreInput = z.infer<typeof scoreSchema>['body'];
export type GameScoreHistoryInput = z.infer<typeof gameScoreHistorySchema>['params'];