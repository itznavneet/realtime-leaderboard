import {z} from "zod";
export const topPlayerReportSchema=z.object({
    query: z.object({
        gameId: z.string().uuid("Invalid game ID"),
        from: z.string().date("Invalid start date"),
        to: z.string().date("Invalid end date"),
        limit: z.coerce.number().int().min(1).max(100).default(10),
    })
})

export type TopPlayersReportInput= z.infer<typeof topPlayerReportSchema>["query"];