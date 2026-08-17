import { Router } from "express";
import { leaderboardController } from "./leaderboard.controller.js";
import { authenticate } from "../../middleware/auth.middleware.js";

const router = Router();

router.post(
  "/game/:gameId/rebuild",
  authenticate,
  leaderboardController.rebuildLeaderboard,
);
router.get(
  "/game/:gameId/me",
  authenticate,
  leaderboardController.getMyRanking,
);
router.get("/game/:gameId", authenticate, leaderboardController.getTopPlayers);
export default router;
