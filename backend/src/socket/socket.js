import { Server } from "socket.io";

let io;

export function initSocketIO(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localhost:3000",
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("join_admin", () => {
      socket.join("admin");
      console.log("Admin joined admin room");
    });

    socket.on("join_user", (userId) => {
      socket.join(`user_${userId}`);
      console.log(`User ${userId} joined their room`);
    });

    socket.on("send_message", async (data) => {
      const { content, sender, senderModel, recipient } = data;

      if (recipient) {
        io.to(`user_${recipient}`).emit("receive_message", data);
        io.to("admin").emit("receive_message", data);
      } else {
        io.to("admin").emit("receive_message", data);
      }
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });

  return io;
}

export function getIO() {
  if (!io) {
    throw new Error("Socket.io not initialized!");
  }
  return io;
}