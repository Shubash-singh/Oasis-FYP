import express from "express";
const router = express.Router();
import {
  getOwnerRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
  getPublicRooms,
  getHotelRooms,
  getPublicRoomById,
  checkRoomAvailability,
  getAllRooms
} from "../controller/room.controller.js";
import { auth } from "../middleware/authMiddleware.js";
import { roomUpload } from "../middleware/uploadMiddleWare.js";

// Public routes - Browse rooms
router.get("/", getPublicRooms);
router.get("/hotel/:hotelId", getHotelRooms);
router.get("/:id/availability", checkRoomAvailability);
router.get("/:id", getPublicRoomById);

// Owner routes - Require authentication
router.get("/owner/rooms", auth, getOwnerRooms);
router.post("/owner/rooms", auth, roomUpload.single("room_image"), createRoom);
router.get("/owner/rooms/:id", auth, getRoomById);
router.put("/owner/rooms/:id", auth, roomUpload.single("room_image"), updateRoom);
router.delete("/owner/rooms/:id", auth, deleteRoom);

// Admin routes
import { adminAuth } from "../middleware/adminMiddleware.js";
router.get("/admin/all", auth, adminAuth, getAllRooms);

export default router;
