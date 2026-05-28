import express from "express";
import { initiateKhaltiPayment, verifyKhaltiPayment } from "../controller/payment.controller.js";
import { auth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/initiate", auth, initiateKhaltiPayment);
router.post("/verify", auth, verifyKhaltiPayment);

export default router;
