import { Server } from "socket.io";
import http from "http";
import express from "express";
import Message from "../models/message.model.js";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

export const getReceiverSocketId = (receiverId) => {
  return userSocketMap[receiverId?.toString()];
};

const userSocketMap = {}; // {userId: socketId}

io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;
  if (userId !== "undefined") userSocketMap[userId] = socket.id;

  // io.emit() is used to send events to all the connected clients
  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  socket.on("sendMessage", async ({ senderId, receiverId, message, roomId }) => {
    try {
        const newMessage = new Message({
            senderId,
            receiverId,
            message,
            roomId
        });
        await newMessage.save();

        const receiverSocketId = getReceiverSocketId(receiverId);
        if (receiverSocketId) {
            // io.to(<socket_id>).emit() is used to send events to a specific client
            io.to(receiverSocketId).emit("newMessage", newMessage);
        }
    } catch (error) {
        console.error("Error in socket sendMessage:", error);
    }
  });

  socket.on("disconnect", () => {
    delete userSocketMap[userId];
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

export const sendNotification = (recipientId, notificationData) => {
  const receiverSocketId = getReceiverSocketId(recipientId);
  if (receiverSocketId) {
    io.to(receiverSocketId).emit("newNotification", notificationData);
  }
};

export { app, io, server };
