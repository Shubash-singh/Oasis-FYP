import express from "express";
import { createReview, getHotelReviews } from "../controller/review.controller.js";
import {auth} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/add", auth, createReview);
router.get("/:hotelId", getHotelReviews);

export default router;
