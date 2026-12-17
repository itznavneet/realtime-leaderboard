import { io } from "socket.io-client";

const socketUrl = process.env.SOCKET_TEST_URL || "http://localhost:5000";
const gameId = process.env.SOCKET_TEST_GAME_ID;

if (!gameId) {
  throw new Error("SOCKET_TEST_GAME_ID is required");
}

const socket = io(socketUrl);

socket.on("connect", () => {
  console.log("Connected:", socket.id);

  socket.emit("join-game", gameId);
});

socket.on("leaderboard-updated", (data) => {
  console.log("Leaderboard updated:", data);
});

socket.on("disconnect", () => {
  console.log("Disconnected");
});
