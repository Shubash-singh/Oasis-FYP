import express from "express";
import { getMessages, getConversations } from "../controller/chat.controller.js";
import { auth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/conversations", auth, getConversations);
router.get("/:id", auth, getMessages);

export default router;
