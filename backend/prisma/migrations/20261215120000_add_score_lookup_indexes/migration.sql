-- Add indexes for the existing score-history and date-filtered report queries.
CREATE INDEX "Score_userId_createdAt_idx" ON "Score"("userId", "createdAt");
CREATE INDEX "Score_gameId_createdAt_idx" ON "Score"("gameId", "createdAt");
