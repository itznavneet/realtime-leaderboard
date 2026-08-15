import { Server } from "socket.io";
import {Server as HttpServer} from "http";
import { env } from "./config/env.js";

let io: Server;

export function initializeSocket(httpServer: HttpServer) {
    io = new Server(httpServer, {
        cors: {
            origin: env.CLIENT_URL,
        },
    });

    io.on("connection", (socket) => {
        console.log("Socket connected:", socket.id);

        socket.on("join-game", (gameId: string) => {
            socket.join(`game:${gameId}`);

            console.log(`Socket ${socket.id} joined game ${gameId}`);
        });

        socket.on("leave-game", (gameId: string) => {
            socket.leave(`game:${gameId}`);

            console.log(`Socket ${socket.id} left game ${gameId}`);
        });

        socket.on("disconnect", () => {
            console.log("Socket disconnected:", socket.id);
        });
    });
    return io;
}

export function getIO(){
    if(!io){
        throw new Error("Socket.io not initialized");
    }
    return io;
}