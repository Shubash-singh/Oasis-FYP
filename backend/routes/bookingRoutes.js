import express from "express";
import {
  createBooking,
  getUserBookings,
  getOwnerBookings,
  getBookingById,
  updateBookingStatus,
  getAllBookings,
  getOwnerGuests,
  getAdminGuests,
  cancelBooking
} from "../controller/booking.controller.js";
import { auth, isAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public/User routes
router.post("/", auth, createBooking);
router.get("/my-bookings", auth, getUserBookings);
router.get("/:id", auth, getBookingById);
router.delete("/:id", auth, cancelBooking);

// Owner routes
router.get("/owner/all", auth, getOwnerBookings);
router.get("/owner/guests", auth, getOwnerGuests);
router.put("/:id/status", auth, updateBookingStatus);

// Admin routes
router.get("/admin/all", auth, isAdmin, getAllBookings);
router.get("/admin/guests", auth, isAdmin, getAdminGuests);

export default router;
