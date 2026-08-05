import { Router } from "express";
import authRoutes from "../modules/auth";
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
export default router;