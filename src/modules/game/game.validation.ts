import {z} from 'zod';

export const gameSchema = z.object({
    body: z.object({
        name: z.string().min(3).max(30),
        description: z.string().max(200).optional(),
    }),
});

export type GameInput = z.infer<typeof gameSchema>['body'];