import Review from "../models/review.model.js";
import Booking from "../models/booking.model.js";
import Hotel from "../models/hotel.model.js";
import Notification from "../models/notification.model.js";
import { sendNotification } from "../socket/socket.js";

export const createReview = async (req, res) => {
  try {
    const { hotel_id, booking_id, rating, comment } = req.body;
    const user_id = req.user.id;

    // Check if booking exists and belongs to user
    const booking = await Booking.findOne({
      _id: booking_id,
      user_id: user_id,
      status: "checked_out",
    }).populate("room_id");

    if (!booking) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking or booking not completed",
      });
    }

    // Derive hotel_id from booking if not provided correctly from frontend
    const effectiveHotelId = hotel_id || booking.room_id?.hotel_id;

    if (!effectiveHotelId) {
      return res.status(400).json({
        success: false,
        message: "Hotel information missing from booking",
      });
    }

    // Check if review already exists for this booking
    const existingReview = await Review.findOne({ booking_id });
    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this stay",
      });
    }

    const review = new Review({
      hotel_id: effectiveHotelId,
      user_id,
      booking_id,
      rating,
      comment,
    });

    await review.save();

    // Notify Hotel Owner about new review
    try {
      const hotel = await Hotel.findById(effectiveHotelId);
      if (hotel && hotel.owner_id) {
        const notificationData = {
          recipient: hotel.owner_id,
          type: "review",
          title: "New Review Received",
          message: `Someone just left a ${rating}-star review for ${hotel.hotel_name}.`,
          data: { reviewId: review._id, hotelId: hotel._id }
        };
        const notification = new Notification(notificationData);
        await notification.save();
        sendNotification(hotel.owner_id, notification);
      }
    } catch (err) {
      console.error("Error sending notification to owner:", err);
    }

    res.status(201).json({
      success: true,
      data: review,
      message: "Review submitted successfully",
    });
  } catch (error) {
    console.error("Error creating review:", error);
    res.status(500).json({
      success: false,
      message: "Failed to submit review",
    });
  }
};

export const getHotelReviews = async (req, res) => {
  try {
    const { hotelId } = req.params;

    const reviews = await Review.find({ hotel_id: hotelId })
      .populate("user_id", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: reviews,
    });
  } catch (error) {
    console.error("Error fetching reviews:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch reviews",
    });
  }
};
