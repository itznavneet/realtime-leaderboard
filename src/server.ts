import http from "http";
import app from "./app";
import { env } from "./config/env";
import { prisma } from "./config/db";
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
  } catch (error) {
    console.error("Error starting server:", error);
    process.exit(1);
  }
}

startServer();
