import express from "express";
const router = express.Router();
import {
  getOwnerHotels,
  getHotelById,
  createHotel,
  updateHotel,
  deleteHotel,
  getAllHotels
} from "../controller/hotel.controller.js";
import { auth } from "../middleware/authMiddleware.js";
import { hotelUpload } from "../middleware/uploadMiddleWare.js";

// Public routes - Browse hotels
router.get("/", getAllHotels);

// Owner routes - Require authentication
router.get("/owner/hotels", auth, getOwnerHotels);
router.post("/owner/hotels", auth, hotelUpload.single("hotel_image"), createHotel);
router.get("/owner/hotels/:id", auth, getHotelById);
router.put("/owner/hotels/:id", auth, hotelUpload.single("hotel_image"), updateHotel);
router.delete("/owner/hotels/:id", auth, deleteHotel);

export default router;
