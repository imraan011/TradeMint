import { io } from "socket.io-client";
import { getAccessToken } from "@/lib/api";

let socket = null;

export const connectSocket = () => {
  if (!socket) {
    socket = io("/", {
      path: "/socket.io",
      withCredentials: true,
      autoConnect: false,
    });
  }
  // har connect se pehle fresh access token lagao
  socket.auth = { token: getAccessToken() };
  if (!socket.connected) {
    socket.connect();
  }
  return socket;
};

export const disconnectSocket = () => {
  socket?.disconnect();
};
