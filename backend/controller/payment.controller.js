import axios from "axios";
import Booking from "../models/booking.model.js";
import Room from "../models/room.model.js";
import { syncHotelAvailableRooms } from "../utils/availability.js";
import dotenv from "dotenv";

dotenv.config();

const KHALTI_SECRET_KEY = process.env.KHALTI_SECRET_KEY || "test_secret_key_your_placeholder";
const KHALTI_API_URL = process.env.KHALTI_API_URL || "https://a.khalti.com/api/v2";

export const initiateKhaltiPayment = async (req, res) => {
  try {
    const { bookingId, amount, purchase_order_id, purchase_order_name, return_url } = req.body;

    if (!bookingId || !amount) {
      return res.status(400).json({ success: false, message: "Booking ID and amount are required" });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    const payload = {
      return_url: return_url || "http://localhost:5173/payment-verification",
      website_url: "http://localhost:5173",
      amount: Math.round(amount * 100), // Khalti expects amount in paisa
      purchase_order_id: purchase_order_id || bookingId,
      purchase_order_name: purchase_order_name || `Room Booking at ${bookingId}`,
      customer_info: {
        name: booking.profiles?.full_name || req.user.name || "Guest",
        email: booking.profiles?.email || req.user.email || "guest@example.com",
        phone: booking.profiles?.phone || "9800000000"
      }
    };


    const response = await axios.post(`${KHALTI_API_URL}/epayment/initiate/`, payload, {
      headers: {
        Authorization: `Key ${KHALTI_SECRET_KEY}`,
        "Content-Type": "application/json"
      }
    });

    if (response.data && response.data.pidx) {
      // Update booking with pidx
      await Booking.findByIdAndUpdate(bookingId, { pidx: response.data.pidx });
      
      return res.status(200).json({
        success: true,
        data: response.data
      });
    } else {
      return res.status(400).json({
        success: false,
        message: "Failed to initiate payment with Khalti"
      });
    }
  } catch (error) {
    console.error("Khalti initiation error:", error.response?.data || error.message);
    res.status(500).json({
      success: false,
      message: "Server error during payment initiation",
      error: error.response?.data || error.message
    });
  }
};

export const verifyKhaltiPayment = async (req, res) => {
  try {
    const { pidx } = req.body;

    if (!pidx) {
      return res.status(400).json({ success: false, message: "pidx is required" });
    }

    const response = await axios.post(`${KHALTI_API_URL}/epayment/lookup/`, { pidx }, {
      headers: {
        Authorization: `Key ${KHALTI_SECRET_KEY}`,
        "Content-Type": "application/json"
      }
    });

    if (response.data && response.data.status === "Completed") {
      // Update booking status
      const booking = await Booking.findOneAndUpdate(
        { pidx },
        { 
          payment_status: "completed", 
          status: "confirmed",
          transaction_id: response.data.transaction_id 
        },
        { new: true }
      );

      if (!booking) {
        return res.status(404).json({ success: false, message: "Booking not found for this pidx" });
      }

      const room = await Room.findById(booking.room_id);
      if (room) {
        await syncHotelAvailableRooms(
          room.hotel_id,
          booking.check_in,
          booking.check_out
        );
      }

      return res.status(200).json({
        success: true,
        message: "Payment verified successfully",
        data: booking
      });
    } else {
      // Update as failed if Khalti says so
      if (response.data && response.data.status === "Failed") {
          await Booking.findOneAndUpdate({ pidx }, { payment_status: "failed" });
      }
      
      return res.status(400).json({
        success: false,
        message: "Payment verification failed or pending",
        status: response.data?.status
      });
    }
  } catch (error) {
    console.error("Khalti verification error:", error.response?.data || error.message);
    res.status(500).json({
      success: false,
      message: "Server error during payment verification",
      error: error.response?.data || error.message
    });
  }
};
