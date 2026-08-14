import { Router } from "express";
import authRoutes from "../modules/auth/index.js";
import gameRoutes from "../modules/game/index.js";
import scoreRoutes from "../modules/score/index.js";
import reportRoutes from "../modules/report/index.js";
import leaderboardRoutes from "../modules/leaderboard/index.js";
const router = Router();

router.get("/", (_, res) => {
  res.json({
    success: true,
    message: "Leaderboard API",
  });
});

router.get("/health", (_, res) => {
  res.json({
    success: true,
    status: "healthy",
    timestamp: new Date(),
  });
});

router.use("/v1/auth", authRoutes);
router.use("/v1/games", gameRoutes);
router.use("/v1/scores", scoreRoutes);
router.use("/v1/leaderboard", leaderboardRoutes);
router.use("/v1/reports", reportRoutes);

export default router;
