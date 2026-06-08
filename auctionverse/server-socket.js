const http = require("http");
const { Server } = require("socket.io");

const server = http.createServer();
const io = new Server(server, {
  cors: {
    origin: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
  },
  transports: ["websocket", "polling"],
});

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  const roomCode = socket.handshake.query.roomCode;
  if (roomCode) {
    socket.join(roomCode);
    console.log(`Socket ${socket.id} joined room ${roomCode}`);
  }

  socket.on("room:join", (data) => {
    socket.join(data.roomCode);
    socket.to(data.roomCode).emit("room:joined", data);
  });

  socket.on("room:chat", (data) => {
    io.to(data.roomCode).emit("room:chat", data);
  });

  socket.on("bid:placed", (data) => {
    io.to(data.roomCode).emit("bid:placed", data);
  });

  socket.on("player:sold", (data) => {
    io.to(data.roomCode).emit("player:sold", data);
  });

  socket.on("player:unsold", (data) => {
    io.to(data.roomCode).emit("player:unsold", data);
  });

  socket.on("simulation:ball-update", (data) => {
    io.to(data.roomCode).emit("simulation:ball-update", data);
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

const PORT = process.env.SOCKET_PORT || 3001;
server.listen(PORT, () => {
  console.log(`Socket.io server running on port ${PORT}`);
});
