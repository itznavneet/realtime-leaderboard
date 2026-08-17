import http from "http";
import app from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./config/db.js";
import { redis } from "./config/redis.js";
import { initializeSocket } from "./socket.js";

async function startServer() {
  try {
    await prisma.$connect();
    console.log("🟢 Prisma Connected");

    const httpServer = http.createServer(app);
    initializeSocket(httpServer);

    httpServer.listen(env.PORT, () => {
      console.log(`Server running on port ${env.PORT}`);
    });

    const shutdown= async () => {
      console.log("\n Shutting down server...");

      httpServer.close(async()=>{
        await prisma.$disconnect();
        await redis.quit();
        console.log("Connections closed");
        process.exit(0);
      })
    }

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("Error starting server:", error);
    process.exit(1);
  }
}

startServer();
