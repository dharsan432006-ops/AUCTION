import { Server as HTTPServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import { NextApiRequest } from "next";

let io: SocketIOServer | null = null;

export function getIO(): SocketIOServer | null {
  return io;
}

export function initSocketServer(server: HTTPServer) {
  if (io) return io;

  io = new SocketIOServer(server, {
    cors: {
      origin: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
    },
    transports: ["websocket", "polling"],
  });

  io.on("connection", (socket) => {
    const roomCode = socket.handshake.query.roomCode as string;

    if (roomCode) {
      socket.join(roomCode);
    }

    socket.on("room:join", (data: { roomCode: string; userId: string; userName: string }) => {
      socket.join(data.roomCode);
      socket.to(data.roomCode).emit("room:joined", {
        userId: data.userId,
        userName: data.userName,
      });
    });

    socket.on("room:leave", (data: { roomCode: string; userId: string }) => {
      socket.leave(data.roomCode);
      socket.to(data.roomCode).emit("room:left", {
        userId: data.userId,
      });
    });

    socket.on("room:chat", (data: { roomCode: string; userId: string; userName: string; message: string }) => {
      io?.to(data.roomCode).emit("room:chat", {
        userId: data.userId,
        userName: data.userName,
        message: data.message,
        timestamp: new Date().toISOString(),
      });
    });

    socket.on("room:team-selected", (data: { roomCode: string; userId: string; teamId: string; teamName: string }) => {
      socket.to(data.roomCode).emit("room:team-selected", {
        userId: data.userId,
        teamId: data.teamId,
        teamName: data.teamName,
      });
    });

    socket.on("auction:started", (data: { roomCode: string }) => {
      io?.to(data.roomCode).emit("auction:started", data);
    });

    socket.on("bid:placed", (data: {
      roomCode: string;
      auctionId: string;
      playerId: string;
      teamId: string;
      amount: number;
    }) => {
      io?.to(data.roomCode).emit("bid:placed", data);
    });

    socket.on("player:sold", (data: {
      roomCode: string;
      playerId: string;
      playerName: string;
      teamId: string;
      teamName: string;
      amount: number;
    }) => {
      io?.to(data.roomCode).emit("player:sold", data);
    });

    socket.on("player:unsold", (data: {
      roomCode: string;
      playerId: string;
      playerName: string;
    }) => {
      io?.to(data.roomCode).emit("player:unsold", data);
    });

    socket.on("simulation:match-started", (data: {
      roomCode: string;
      matchId: string;
      homeTeam: string;
      awayTeam: string;
    }) => {
      io?.to(data.roomCode).emit("simulation:match-started", data);
    });

    socket.on("simulation:ball-update", (data: {
      roomCode: string;
      matchId: string;
      over: number;
      ball: number;
      runs: number;
      wicket: boolean;
      description: string;
    }) => {
      io?.to(data.roomCode).emit("simulation:ball-update", data);
    });

    socket.on("simulation:match-completed", (data: {
      roomCode: string;
      matchId: string;
      winner: string;
      result: string;
    }) => {
      io?.to(data.roomCode).emit("simulation:match-completed", data);
    });

    socket.on("disconnect", () => {
      // cleanup
    });
  });

  return io;
}
