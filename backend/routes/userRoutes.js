import express from "express";
import { getUsers } from "../controller/userController.js";
import { auth, isAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", auth, isAdmin, getUsers);

export default router;
