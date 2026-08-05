import app from "./app";
import { env } from "./config/env";
import { prisma } from "./config/db";

async function startServer() {
  try {
    await prisma.$connect();
    console.log("🟢 Prisma Connected");

    app.listen(env.PORT, () => {
      console.log(`🚀 Server running on port ${env.PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
}

startServer();