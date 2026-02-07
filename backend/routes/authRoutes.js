import express from "express";
const router = express.Router();
import { register, login ,logout} from "../controller/auth.controller.js";
import { auth } from "../middleware/authMiddleware.js";
import {upload} from "../middleware/uploadMiddleWare.js";

router.post("/register", register);
router.post("/login", login);
router.get("/logout", logout);
export default router;