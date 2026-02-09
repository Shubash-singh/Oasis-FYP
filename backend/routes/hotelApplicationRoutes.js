import express from "express";
const router = express.Router();
import {
  submitApplication,
  getAllApplications,
  getApplicationById,
  approveApplication,
  declineApplication,
  getApplicationStats
} from "../controller/hotelApplication.controller.js";
import { auth } from "../middleware/authMiddleware.js";
import { adminAuth } from "../middleware/adminMiddleware.js";
import { hotelUpload } from "../middleware/uploadMiddleWare.js";

// Authenticated user route - Submit hotel application
router.post("/", auth, hotelUpload.single("hotel_image"), submitApplication);

// Admin routes - Require authentication and admin role
router.get("/admin/applications", auth, adminAuth, getAllApplications);
router.get("/admin/applications/statistics", auth, adminAuth, getApplicationStats);
router.get("/admin/applications/:id", auth, adminAuth, getApplicationById);
router.put("/admin/applications/:id/approve", auth, adminAuth, approveApplication);
router.put("/admin/applications/:id/decline", auth, adminAuth, declineApplication);

export default router;
