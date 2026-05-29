import { io } from "socket.io-client";

const SOCKET_URL = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";

export const socket = io(SOCKET_URL, {
  autoConnect: false,
  withCredentials: true,
});

export const connectSocket = (userId, isAdmin = false) => {
  if (!socket.connected) {
    socket.connect();
  }
  if (isAdmin) {
    socket.emit("join_admin");
  } else if (userId) {
    socket.emit("join_user", userId);
  }
};

export const disconnectSocket = () => {
  if (socket.connected) {
    socket.disconnect();
  }
};

export const sendMessage = (data) => {
  socket.emit("send_message", data);
};

export const onReceiveMessage = (callback) => {
  socket.on("receive_message", callback);
};

export const offReceiveMessage = () => {
  socket.off("receive_message");
};