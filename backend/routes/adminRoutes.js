import express from "express";
const router = express.Router();
import { getPlatformStats } from "../controller/admin.controller.js";
import { auth } from "../middleware/authMiddleware.js";
import { adminAuth } from "../middleware/adminMiddleware.js";

// Global platform statistics (Admin Only)
router.get("/stats", auth, adminAuth, getPlatformStats);

export default router;
