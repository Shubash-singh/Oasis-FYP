import express from "express";
import { getUsers, getProfile, updateProfile, uploadProfileImage } from "../controller/userController.js";
import { auth, isAdmin } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleWare.js";

const router = express.Router();

router.get("/", auth, isAdmin, getUsers);
router.get("/profile", auth, getProfile);
router.put("/profile", auth, updateProfile);
router.post("/profile/upload", auth, upload.single("profile_image"), uploadProfileImage);

export default router;
