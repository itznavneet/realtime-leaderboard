import { io } from "socket.io-client";

const socket = io("http://13.48.117.187");

const gameId = "5e23917c-ae19-441e-86ad-873481b0a8f9";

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